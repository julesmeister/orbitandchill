/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { Button } from "@/components/base/buttons/button";
import { Counter } from "@/components/base/badges/counter";
import { Chip } from "@/components/base/badges/chip";
import { Input } from "@/components/base/input/input";
import { Spinner } from "@/components/base/spinner/spinner";
import { RiAddLine, RiDeleteBinLine, RiEdit2Line, RiEraserLine, RiRefreshLine, RiRestartLine } from "@remixicon/react";
import { useState } from 'react';
import { useCategories } from '@/hooks/useCategories';
import { useAdminStats } from '@/hooks/useAdminStats';
import { DEFAULT_CATEGORY_DATA } from '@/types/categories';

interface ToastState {
  show: boolean;
  title: string;
  message: string;
  status: 'loading' | 'success' | 'error' | 'info';
}

interface CategoryManagerProps {
  isVisible: boolean;
  onToast: (toast: ToastState) => void;
}

export default function CategoryManager({ isVisible, onToast }: CategoryManagerProps) {
  const {
    categories,
    isLoading: categoriesLoading,
    error: categoriesError,
    fallback: categoriesFallback,
    addCategory,
    updateCategory: updateCategoryDb,
    deleteCategory: deleteCategoryDb,
    refreshCategories
  } = useCategories();
  
  const { stats } = useAdminStats();

  const [newCategory, setNewCategory] = useState('');
  const [editingCategory, setEditingCategory] = useState<{id: string, value: string} | null>(null);

  const handleAddCategory = async () => {
    if (newCategory.trim() && !categories.some(cat => cat.name === newCategory.trim())) {
      const success = await addCategory({
        name: newCategory.trim(),
        color: DEFAULT_CATEGORY_DATA.color,
        description: `Discussion category: ${newCategory.trim()}`
      });
      
      if (success) {
        setNewCategory('');
        onToast({
          show: true,
          title: 'Category Added',
          message: 'Category has been created successfully.',
          status: 'success'
        });
      } else {
        onToast({
          show: true,
          title: 'Add Failed',
          message: 'Failed to create category. Please try again.',
          status: 'error'
        });
      }
    }
  };

  const handleEditCategory = async (categoryId: string, newValue: string) => {
    if (newValue.trim() && !categories.some(cat => cat.name === newValue.trim() && cat.id !== categoryId)) {
      const success = await updateCategoryDb(categoryId, { name: newValue.trim() });
      
      if (success) {
        setEditingCategory(null);
        onToast({
          show: true,
          title: 'Category Updated',
          message: 'Category has been updated successfully.',
          status: 'success'
        });
      } else {
        onToast({
          show: true,
          title: 'Update Failed',
          message: 'Failed to update category. Please try again.',
          status: 'error'
        });
      }
    }
  };

  const handleDeleteCategory = async (categoryId: string) => {
    const category = categories.find(cat => cat.id === categoryId);
    if (!category || category.isDefault) {
      onToast({
        show: true,
        title: 'Delete Failed',
        message: 'Cannot delete default category.',
        status: 'error'
      });
      return;
    }

    const success = await deleteCategoryDb(categoryId);
    
    if (success) {
      onToast({
        show: true,
        title: 'Category Deleted',
        message: 'Category has been deleted successfully.',
        status: 'success'
      });
    } else {
      onToast({
        show: true,
        title: 'Delete Failed',
        message: 'Failed to delete category. Please try again.',
        status: 'error'
      });
    }
  };

  const handleResetCategories = async () => {
    await refreshCategories();
    onToast({
      show: true,
      title: 'Categories Reset',
      message: 'Categories have been reset to defaults.',
      status: 'success'
    });
  };

  const handleRecalculateUsage = async () => {
    onToast({
      show: true,
      title: 'Recalculating Usage',
      message: 'Updating category usage counts based on actual posts...',
      status: 'loading'
    });

    try {
      const response = await fetch('/api/categories', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'recalculate-usage' })
      });

      const result = await response.json();

      if (result.success) {
        await refreshCategories();
        
        onToast({
          show: true,
          title: 'Usage Counts Updated',
          message: `Successfully updated usage counts for ${result.meta?.categoriesUpdated || 0} categories.`,
          status: 'success'
        });
      } else {
        onToast({
          show: true,
          title: 'Update Failed',
          message: result.error || 'Failed to recalculate usage counts.',
          status: 'error'
        });
      }
    } catch (error) {
      onToast({
        show: true,
        title: 'Update Failed',
        message: 'Network error while recalculating usage counts.',
        status: 'error'
      });
    }
  };

  const handleCleanupCategoryNames = async () => {
    onToast({
      show: true,
      title: 'Cleaning Names',
      message: 'Removing trailing numbers from category names...',
      status: 'loading'
    });

    try {
      const response = await fetch('/api/categories', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'cleanup-names' })
      });

      const result = await response.json();

      if (result.success) {
        await refreshCategories();
        
        const changesCount = Object.keys(result.data || {}).length;
        onToast({
          show: true,
          title: 'Names Cleaned',
          message: changesCount > 0 
            ? `Successfully cleaned ${changesCount} category names.`
            : 'All category names were already clean.',
          status: 'success'
        });
      } else {
        onToast({
          show: true,
          title: 'Cleanup Failed',
          message: result.error || 'Failed to cleanup category names.',
          status: 'error'
        });
      }
    } catch (error) {
      onToast({
        show: true,
        title: 'Cleanup Failed',
        message: 'Network error while cleaning category names.',
        status: 'error'
      });
    }
  };

  if (!isVisible) return null;

  return (
    <section className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <h3 className="text-title-3-semibold text-text-primary">Manage Categories</h3>
        <div className="flex flex-wrap gap-2">
          <Button type="button" size="small" variant="secondary" leadingIcon={RiRestartLine} onClick={handleResetCategories}>
            Reset to Defaults
          </Button>
          <Button type="button" size="small" variant="secondary" leadingIcon={RiRefreshLine} onClick={handleRecalculateUsage}>
            Fix Usage Counts
          </Button>
          <Button type="button" size="small" variant="secondary" leadingIcon={RiEraserLine} onClick={handleCleanupCategoryNames}>
            Clean Names
          </Button>
        </div>
      </div>

      <div className="flex items-start gap-2">
        <Input
          aria-label="New category name"
          value={newCategory}
          onChange={setNewCategory}
          placeholder="Add new category..."
          className="flex-1"
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAddCategory();
            }
          }}
        />
        <Button type="button" variant="primary" leadingIcon={RiAddLine} disabled={!newCategory.trim()} onClick={handleAddCategory}>
          Add
        </Button>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-body-2-medium text-text-secondary">
              Current categories ({categories.length})
            </span>
            {categoriesFallback && (
              <Chip variant="caption" color="yellow">Fallback Mode</Chip>
            )}
            {categoriesLoading && (
              <Chip variant="caption" color="blue" className="gap-1">
                <Spinner size="xs" aria-hidden className="text-current" />
                Loading...
              </Chip>
            )}
          </div>
          {categoriesError && (
            <Button type="button" size="xs" variant="secondary" onClick={refreshCategories}>
              Retry
            </Button>
          )}
        </div>

        <ul className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <li
              key={category.id}
              className="flex min-h-12 items-center gap-2 rounded-xl border border-separator-border bg-background-secondary-default p-2"
            >
              {editingCategory?.id === category.id ? (
                <Input
                  aria-label={`Rename ${category.name}`}
                  size="small"
                  value={editingCategory.value}
                  onChange={(value) => setEditingCategory({ id: category.id, value })}
                  className="flex-1"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleEditCategory(category.id, editingCategory.value);
                    }
                    if (e.key === 'Escape') {
                      setEditingCategory(null);
                    }
                  }}
                  onBlur={() => setEditingCategory(null)}
                  autoFocus
                />
              ) : (
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  {/* Swatch shows the category's stored colour value (user data, not a theme colour) */}
                  <span
                    aria-hidden
                    className="size-3 shrink-0 rounded-full border border-separator-border"
                    style={{ backgroundColor: category.color }}
                    title={`Color: ${category.color}`}
                  />
                  <span className="min-w-0 truncate text-body-2-medium text-text-primary">
                    {category.name}
                    {category.isDefault && (
                      <span className="ms-1 text-caption-1-medium text-text-tertiary">(default)</span>
                    )}
                  </span>
                  {/* Real count from admin stats instead of the stale database usageCount */}
                  <Counter color="neutral">{stats.categoryCounts[category.name] || 0}</Counter>
                </div>
              )}

              <div className="flex shrink-0 gap-1">
                <Button type="button" size="xs" variant="secondary" iconOnly leadingIcon={RiEdit2Line} aria-label={`Edit ${category.name}`} disabled={categoriesLoading} onClick={() => setEditingCategory({ id: category.id, value: category.name })} />
                {!category.isDefault && (
                  <Button type="button" size="xs" variant="secondary" iconOnly leadingIcon={RiDeleteBinLine} aria-label={`Delete ${category.name}`} disabled={categoriesLoading} onClick={() => handleDeleteCategory(category.id)} className="hover:text-text-error-primary" />
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}