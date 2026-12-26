package com.vocaking.service;

import com.vocaking.repository.TtsAudioRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;

import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest(properties = "spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.H2Dialect")
class TtsServiceTest {

    @Autowired TtsAudioRepository repository;

    /** Azure 대신 호출 기록만 남기는 TtsService */
    static class FakeAzureTts extends TtsService {
        final List<String> calls = new ArrayList<>();
        FakeAzureTts(TtsAudioRepository repo) { super(repo); }
        @Override public boolean isEnabled() { return true; }
        @Override protected byte[] requestAzure(String text, String rate) {
            calls.add(rate + "|" + text);
            return ("mp3:" + rate + ":" + text).getBytes();
        }
    }

    @Test
    void 처음엔_Azure를_부르고_DB에_저장한다() {
        FakeAzureTts tts = new FakeAzureTts(repository);
        byte[] audio = tts.synthesize("I am Tim.");
        assertEquals(1, tts.calls.size());
        assertEquals(1, repository.count());
        assertArrayEquals(audio, tts.synthesize("I am Tim."));
        assertEquals(1, tts.calls.size(), "두 번째는 Azure를 부르지 않음");
    }

    @Test
    void 서버를_다시_시작해도_DB에서_가져온다() {
        new FakeAzureTts(repository).synthesize("He is happy.");
        FakeAzureTts restarted = new FakeAzureTts(repository);  // 메모리 캐시가 빈 새 인스턴스
        restarted.synthesize("He is happy.");
        assertTrue(restarted.calls.isEmpty(), "재시작 후에도 Azure 호출 없음");
    }

    @Test
    void 대소문자와_띄어쓰기가_달라도_같은_음성() {
        FakeAzureTts tts = new FakeAzureTts(repository);
        tts.synthesize("I am  Tim.");
        tts.synthesize("  i am tim. ");
        assertEquals(1, tts.calls.size());
    }

    @Test
    void 천천히는_따로_저장한다() {
        FakeAzureTts tts = new FakeAzureTts(repository);
        tts.synthesize("We are friends.");
        tts.synthesize("We are friends.", true);
        assertEquals(List.of("-10%|We are friends.", "-25%|We are friends."), tts.calls);
        assertEquals(2, repository.count());
    }

    @Test
    void 긴_문장도_그대로_저장한다() {
        String longSentence = "If my older brother were not so busy preparing for his exams, he would play soccer with me more often than he does now.";
        assertTrue(longSentence.length() > 100);
        FakeAzureTts tts = new FakeAzureTts(repository);
        tts.synthesize(longSentence);
        assertEquals(longSentence, repository.findAll().get(0).getText());
    }
}
