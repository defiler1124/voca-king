package com.vocaking.service;

import com.vocaking.entity.TtsAudio;
import com.vocaking.repository.TtsAudioRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;

import jakarta.annotation.PostConstruct;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Azure TTS 서비스 (REST API 방식)
 *
 * 만든 음성은 DB(tts_audio)에 저장해 재사용하고, 자주 쓰는 것은 메모리에도 잠깐 보관
 */
@Service
@Slf4j
@RequiredArgsConstructor
public class TtsService {

    private static final String VOICE = "en-US-JennyNeural";
    /** 기본 속도 (보카킹 · 라이팅 기본) */
    static final String RATE_NORMAL = "-10%";
    /** 천천히 (라이팅 따라 말하기, 원본 0.82배속과 비슷하게) */
    static final String RATE_SLOW = "-25%";
    /** 최대 글자 수 (라이팅 긴 문장 약 130자) */
    public static final int MAX_TEXT_LENGTH = 300;
    private static final int MEMORY_CACHE_SIZE = 300;

    private final TtsAudioRepository audioRepository;

    @Value("${azure.speech.key:}")
    private String speechKey;

    @Value("${azure.speech.region:eastus}")
    private String speechRegion;

    @Value("${azure.speech.enabled:false}")
    private boolean ttsEnabled;

    /** 음질 (말소리용 48kbps, 128kbps로 되돌리려면 audio-16khz-128kbitrate-mono-mp3) */
    @Value("${azure.speech.format:audio-24khz-48kbitrate-mono-mp3}")
    private String outputFormat = "audio-24khz-48kbitrate-mono-mp3";

    private HttpClient httpClient;
    private String ttsEndpoint;

    /** 최근 사용한 음성 (DB 조회도 줄이기 위한 작은 메모리 캐시) */
    private final Map<String, byte[]> memoryCache = new LinkedHashMap<>(16, 0.75f, true) {
        @Override
        protected boolean removeEldestEntry(Map.Entry<String, byte[]> eldest) {
            return size() > MEMORY_CACHE_SIZE;
        }
    };

    @PostConstruct
    public void init() {
        if (ttsEnabled && speechKey != null && !speechKey.isEmpty()) {
            httpClient = HttpClient.newHttpClient();
            ttsEndpoint = String.format("https://%s.tts.speech.microsoft.com/cognitiveservices/v1", speechRegion);
            log.info("Azure TTS 초기화 완료 (region: {}, format: {})", speechRegion, outputFormat);
        } else {
            log.info("Azure TTS 비활성화 상태");
        }
    }

    /** 텍스트를 음성으로 변환 (기본 속도) */
    public byte[] synthesize(String text) {
        return synthesize(text, false);
    }

    /**
     * 텍스트를 음성으로 변환
     *
     * @param text 변환할 텍스트
     * @param slow true면 천천히
     * @return MP3 오디오 데이터
     */
    public byte[] synthesize(String text, boolean slow) {
        if (!isEnabled()) {
            throw new RuntimeException("TTS 서비스가 비활성화되어 있습니다");
        }
        String normalized = text.trim().replaceAll("\\s+", " ");
        String rate = slow ? RATE_SLOW : RATE_NORMAL;
        String key = cacheKey(rate, normalized);

        // 1) 메모리
        synchronized (memoryCache) {
            byte[] cached = memoryCache.get(key);
            if (cached != null) return cached;
        }
        // 2) DB
        byte[] audio = audioRepository.findByCacheKey(key).map(TtsAudio::getAudio).orElse(null);
        // 3) Azure → DB 저장
        if (audio == null) {
            audio = requestAzure(normalized, rate);
            try {
                audioRepository.save(TtsAudio.builder()
                        .cacheKey(key).text(normalized).voice(VOICE).rate(rate).format(outputFormat).audio(audio)
                        .build());
            } catch (DataIntegrityViolationException e) {
                // 같은 문장을 동시에 요청해 다른 요청이 먼저 저장한 경우 → 그대로 사용
                log.debug("TTS 음성 이미 저장됨: {}", normalized);
            }
        }
        synchronized (memoryCache) {
            memoryCache.put(key, audio);
        }
        return audio;
    }

    /** Azure 호출 (테스트에서 바꿔 끼울 수 있게 분리) */
    protected byte[] requestAzure(String text, String rate) {
        try {
            String ssml = String.format("""
                <speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'>
                    <voice name='%s'>
                        <prosody rate='%s'>%s</prosody>
                    </voice>
                </speak>
                """, VOICE, rate, escapeXml(text));

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(ttsEndpoint))
                    .header("Ocp-Apim-Subscription-Key", speechKey)
                    .header("Content-Type", "application/ssml+xml")
                    .header("X-Microsoft-OutputFormat", outputFormat)
                    .header("User-Agent", "VocaKing")
                    .POST(HttpRequest.BodyPublishers.ofString(ssml))
                    .build();

            HttpResponse<byte[]> response = httpClient.send(request, HttpResponse.BodyHandlers.ofByteArray());

            if (response.statusCode() == 200) {
                return response.body();
            }
            log.error("Azure TTS API 오류: {} - {}", response.statusCode(), new String(response.body()));
            throw new RuntimeException("음성 변환 실패: HTTP " + response.statusCode());
        } catch (RuntimeException e) {
            throw e;
        } catch (Exception e) {
            log.error("TTS 변환 실패: {}", e.getMessage());
            throw new RuntimeException("음성 변환에 실패했습니다: " + e.getMessage());
        }
    }

    /** 같은 음성·속도·음질·문장(대소문자 무시)이면 같은 키 */
    private String cacheKey(String rate, String normalized) {
        String raw = VOICE + "|" + rate + "|" + outputFormat + "|" + normalized.toLowerCase();
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(raw.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    /**
     * XML 특수문자 이스케이프
     */
    private String escapeXml(String text) {
        return text
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&apos;");
    }

    /**
     * TTS 활성화 여부 확인
     */
    public boolean isEnabled() {
        return ttsEnabled && httpClient != null;
    }
}
