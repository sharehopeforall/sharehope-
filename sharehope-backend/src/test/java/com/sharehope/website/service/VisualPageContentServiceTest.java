package com.sharehope.website.service;

import com.sharehope.website.dto.VisualPageContentResponse;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.sharehope.website.model.VisualPageContent;
import com.sharehope.website.repository.VisualPageContentRepository;
import java.time.OffsetDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

class VisualPageContentServiceTest {
    private final VisualPageContentRepository repository = mock(VisualPageContentRepository.class);
    private final VisualPageDraftTranslationService translation = mock(VisualPageDraftTranslationService.class);
    private final VisualPageContentService service = new VisualPageContentService(repository, translation);

    @Test
    void rejectsUnsafeMediaUrls() {
        Map<String, Object> patch = Map.of(
                "selector", "[data-visual-key=hero]",
                "type", "image",
                "value", "javascript:alert(1)"
        );
        assertThrows(
                IllegalArgumentException.class,
                () -> service.saveDraft("/", "en", Map.of("hero::image", patch), 0L)
        );
    }

    @Test
    void rejectsStaleEditorVersion() {
        VisualPageContent page = VisualPageContent.builder()
                .id(UUID.randomUUID())
                .pagePath("/")
                .locale("en")
                .draftContent(new HashMap<>())
                .publishedContent(new HashMap<>())
                .updatedAt(OffsetDateTime.now())
                .version(3L)
                .build();
        when(repository.findByPagePathAndLocale("/", "en")).thenReturn(Optional.of(page));
        Map<String, Object> patch = Map.of(
                "selector", "[data-visual-key=title]",
                "type", "text",
                "value", "Updated title"
        );

        ResponseStatusException error = assertThrows(
                ResponseStatusException.class,
                () -> service.saveDraft("/", "en", Map.of("title::text", patch), 2L)
        );
        assertEquals(409, error.getStatusCode().value());
    }

    @Test
    void savesSourceDraftBeforeStartingTranslation() {
        VisualPageContent page = VisualPageContent.builder()
                .id(UUID.randomUUID())
                .pagePath("/")
                .locale("en")
                .draftContent(new HashMap<>())
                .publishedContent(new HashMap<>())
                .updatedAt(OffsetDateTime.now())
                .version(0L)
                .build();
        when(repository.findByPagePathAndLocale("/", "en")).thenReturn(Optional.of(page));
        Map<String, Object> patch = Map.of(
                "selector", "[data-visual-key=title]",
                "type", "text",
                "value", "A brighter future"
        );
        Map<String, Object> content = Map.of("title::text", patch);
        VisualPageContentResponse result = service.saveDraft("/", "en", content, 0L);

        assertEquals(content, result.draftContent());
        assertEquals(content, page.getDraftContent());
        verify(repository).save(page);
        verify(repository).flush();
        verify(translation).translate("/", "en", content, 0L);
    }

    @Test
    void frenchPublishedContentUsesEnglishMediaAndKeepsFrenchText() {
        Map<String, Object> englishImage = Map.of(
                "selector", "[data-visual-key=hero]",
                "type", "image",
                "value", "/uploads/group.webp"
        );
        Map<String, Object> frenchText = Map.of(
                "selector", "[data-visual-key=title]",
                "type", "text",
                "value", "Nos Programmes"
        );
        VisualPageContent english = VisualPageContent.builder()
                .id(UUID.randomUUID())
                .pagePath("/programs")
                .locale("en")
                .publishedContent(new HashMap<>(Map.of("hero::image", englishImage)))
                .updatedAt(OffsetDateTime.now())
                .build();
        VisualPageContent french = VisualPageContent.builder()
                .id(UUID.randomUUID())
                .pagePath("/programs")
                .locale("fr")
                .publishedContent(new HashMap<>(Map.of("title::text", frenchText)))
                .updatedAt(OffsetDateTime.now())
                .build();
        when(repository.findByPagePathAndLocale("/programs", "fr")).thenReturn(Optional.of(french));
        when(repository.findByPagePathAndLocale("/programs", "en")).thenReturn(Optional.of(english));

        Map<String, Object> result = service.getPublished("/programs", "fr");

        assertEquals(frenchText, result.get("title::text"));
        assertEquals(englishImage, result.get("hero::image"));
    }

    @Test
    void mediaSavedInFrenchIsMirroredIntoEnglishDraft() {
        Map<String, Object> englishText = Map.of(
                "selector", "[data-visual-key=title]",
                "type", "text",
                "value", "Our Programs"
        );
        VisualPageContent french = VisualPageContent.builder()
                .id(UUID.randomUUID())
                .pagePath("/programs")
                .locale("fr")
                .draftContent(new HashMap<>())
                .publishedContent(new HashMap<>())
                .updatedAt(OffsetDateTime.now())
                .version(2L)
                .build();
        VisualPageContent english = VisualPageContent.builder()
                .id(UUID.randomUUID())
                .pagePath("/programs")
                .locale("en")
                .draftContent(new HashMap<>(Map.of("title::text", englishText)))
                .publishedContent(new HashMap<>())
                .updatedAt(OffsetDateTime.now())
                .version(4L)
                .build();
        when(repository.findByPagePathAndLocale("/programs", "fr")).thenReturn(Optional.of(french));
        when(repository.findByPagePathAndLocale("/programs", "en")).thenReturn(Optional.of(english));
        Map<String, Object> image = Map.of(
                "selector", "[data-visual-key=hero]",
                "type", "image",
                "value", "/uploads/new-group.webp"
        );
        Map<String, Object> frenchText = Map.of(
                "selector", "[data-visual-key=title]",
                "type", "text",
                "value", "Nos Programmes"
        );
        Map<String, Object> content = Map.of("hero::image", image, "title::text", frenchText);

        service.saveDraft("/programs", "fr", content, 2L);

        assertEquals(englishText, english.getDraftContent().get("title::text"));
        assertEquals(image, english.getDraftContent().get("hero::image"));
    }
}
