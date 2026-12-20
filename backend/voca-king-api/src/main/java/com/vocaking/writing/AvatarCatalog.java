package com.vocaking.writing;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.InputStream;
import java.util.*;

/**
 * 아바타 아이템 목록·가격 (원본 PA에서 자동 생성한 resources/writing/avatar-items.json)
 * 가격은 서버 값만 믿음 — 브라우저가 보낸 가격은 쓰지 않음
 */
@Component
public class AvatarCatalog {

    public record Item(String category, String id, String name, int price) {}

    private final Map<String, String> labels = new LinkedHashMap<>();
    private final Map<String, Map<String, Item>> items = new LinkedHashMap<>();
    private final Map<String, String> defaults = new LinkedHashMap<>();

    public AvatarCatalog(ObjectMapper mapper) throws IOException {
        try (InputStream in = new ClassPathResource("writing/avatar-items.json").getInputStream()) {
            JsonNode root = mapper.readTree(in);
            root.get("default").fields().forEachRemaining(e -> defaults.put(e.getKey(), e.getValue().asText()));
            root.get("categories").fields().forEachRemaining(c -> {
                labels.put(c.getKey(), c.getValue().get("label").asText());
                Map<String, Item> m = new LinkedHashMap<>();
                for (JsonNode it : c.getValue().get("items")) {
                    m.put(it.get("id").asText(), new Item(c.getKey(), it.get("id").asText(), it.get("name").asText(), it.get("price").asInt()));
                }
                items.put(c.getKey(), m);
            });
        }
    }

    public Optional<Item> find(String category, String id) {
        Map<String, Item> m = category == null ? null : items.get(category);
        return m == null || id == null ? Optional.empty() : Optional.ofNullable(m.get(id));
    }

    public String label(String category) { return labels.getOrDefault(category, category); }

    public Map<String, String> defaults() { return Collections.unmodifiableMap(defaults); }

    public Set<String> categories() { return items.keySet(); }

    public int itemCount() { return items.values().stream().mapToInt(Map::size).sum(); }
}
