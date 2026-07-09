package com.prepiq.service;

import com.prepiq.dto.CategoryDto;
import com.prepiq.entity.Category;
import com.prepiq.entity.State;
import com.prepiq.exception.BadRequestException;
import com.prepiq.exception.ResourceNotFoundException;
import com.prepiq.repository.CategoryRepository;
import com.prepiq.repository.StateRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final StateRepository stateRepository;

    @Transactional(readOnly = true)
    public List<CategoryDto> getAllCategories(Long stateId) {
        List<Category> categories;
        if (stateId != null) {
            categories = categoryRepository.findByIsStateSpecificFalseOrStateId(stateId);
        } else {
            categories = categoryRepository.findAll();
        }
        return categories.stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public CategoryDto getCategoryById(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));
        return mapToDto(category);
    }

    @Transactional(readOnly = true)
    public CategoryDto getCategoryBySlug(String slug) {
        Category category = categoryRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with slug: " + slug));
        return mapToDto(category);
    }

    @Transactional
    public CategoryDto createCategory(CategoryDto dto) {
        if (categoryRepository.existsByName(dto.getName())) {
            throw new BadRequestException("Category with name '" + dto.getName() + "' already exists");
        }

        String slug = generateSlug(dto.getName());
        if (categoryRepository.existsBySlug(slug)) {
            throw new BadRequestException("Category slug generated from name already exists");
        }

        State state = null;
        if (dto.isStateSpecific() && dto.getStateId() != null) {
            state = stateRepository.findById(dto.getStateId())
                    .orElseThrow(() -> new ResourceNotFoundException("State not found"));
        }

        Category category = Category.builder()
                .name(dto.getName())
                .description(dto.getDescription())
                .slug(slug)
                .isStateSpecific(dto.isStateSpecific())
                .state(state)
                .build();

        category = categoryRepository.save(category);
        return mapToDto(category);
    }

    @Transactional
    public CategoryDto updateCategory(Long id, CategoryDto dto) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));

        if (!category.getName().equalsIgnoreCase(dto.getName()) && categoryRepository.existsByName(dto.getName())) {
            throw new BadRequestException("Category with name '" + dto.getName() + "' already exists");
        }

        category.setName(dto.getName());
        category.setDescription(dto.getDescription());
        category.setSlug(generateSlug(dto.getName()));
        category.setStateSpecific(dto.isStateSpecific());

        State state = null;
        if (dto.isStateSpecific() && dto.getStateId() != null) {
            state = stateRepository.findById(dto.getStateId())
                    .orElseThrow(() -> new ResourceNotFoundException("State not found"));
        }
        category.setState(state);

        category = categoryRepository.save(category);
        return mapToDto(category);
    }

    @Transactional
    public void deleteCategory(Long id) {
        if (!categoryRepository.existsById(id)) {
            throw new ResourceNotFoundException("Category not found with id: " + id);
        }
        categoryRepository.deleteById(id);
    }

    private String generateSlug(String name) {
        return name.toLowerCase()
                .replaceAll("[^a-z0-9\\s]", "")
                .replaceAll("\\s+", "-")
                .trim();
    }

    public CategoryDto mapToDto(Category category) {
        return CategoryDto.builder()
                .id(category.getId())
                .name(category.getName())
                .description(category.getDescription())
                .slug(category.getSlug())
                .isStateSpecific(category.isStateSpecific())
                .stateId(category.getState() != null ? category.getState().getId() : null)
                .stateName(category.getState() != null ? category.getState().getName() : null)
                .build();
    }
}
