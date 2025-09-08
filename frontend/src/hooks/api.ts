import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import {
  authApi,
  foodApi,
  mealApi,
  nutritionApi,
  apiUtils,
} from '@/services/nutrition';
import { useAppStore } from '@/store';
import { format } from 'date-fns';

// Query Keys
export const queryKeys = {
  auth: {
    user: ['auth', 'user'] as const,
  },
  foods: {
    all: ['foods'] as const,
    search: (query: string, params?: any) => ['foods', 'search', query, params] as const,
    favorites: ['foods', 'favorites'] as const,
    byId: (id: string) => ['foods', id] as const,
    barcode: (barcode: string) => ['foods', 'barcode', barcode] as const,
  },
  meals: {
    all: ['meals'] as const,
    byDate: (date: string) => ['meals', 'date', date] as const,
    byId: (id: string) => ['meals', id] as const,
    recent: ['meals', 'recent'] as const,
  },
  nutrition: {
    daily: (date: string) => ['nutrition', 'daily', date] as const,
    trends: (period: string, startDate?: string) => 
      ['nutrition', 'trends', period, startDate] as const,
    weekly: (weekStart: string) => ['nutrition', 'weekly', weekStart] as const,
    monthly: (month: string) => ['nutrition', 'monthly', month] as const,
  },
};

// Auth Hooks
export function useCurrentUser() {
  return useQuery({
    queryKey: queryKeys.auth.user,
    queryFn: authApi.getCurrentUser,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: false,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const setUser = useAppStore(state => state.setUser);

  return useMutation({
    mutationFn: authApi.updateProfile,
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.auth.user, user);
      setUser(user);
      toast.success('Profile updated successfully');
    },
    onError: (error: any) => {
      toast.error(apiUtils.handleApiError(error));
    },
  });
}

export function useUpdateGoals() {
  const queryClient = useQueryClient();
  const setUser = useAppStore(state => state.setUser);

  return useMutation({
    mutationFn: authApi.updateGoals,
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.auth.user, user);
      setUser(user);
      toast.success('Goals updated successfully');
    },
    onError: (error: any) => {
      toast.error(apiUtils.handleApiError(error));
    },
  });
}

// Food Hooks
export function useFoodSearch(query: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.foods.search(query),
    queryFn: () => foodApi.searchFoods({ query, limit: 20 }),
    enabled: enabled && query.length > 2,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

export function useUSDAFoodSearch(query: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.foods.search(query, 'usda'),
    queryFn: () => foodApi.searchUSDAFoods(query, 20),
    enabled: enabled && query.length > 2,
    staleTime: 10 * 60 * 1000,
  });
}

export function useFoodById(id: string) {
  return useQuery({
    queryKey: queryKeys.foods.byId(id),
    queryFn: () => foodApi.getFoodById(id),
    enabled: !!id,
    staleTime: 30 * 60 * 1000, // 30 minutes
  });
}

export function useFavoriteFoods() {
  return useQuery({
    queryKey: queryKeys.foods.favorites,
    queryFn: foodApi.getFavoriteFoods,
    staleTime: 5 * 60 * 1000,
  });
}

export function useCreateFood() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: foodApi.createCustomFood,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.foods.all });
      toast.success('Custom food created successfully');
    },
    onError: (error: any) => {
      toast.error(apiUtils.handleApiError(error));
    },
  });
}

export function useBarcodeSearch(barcode: string, enabled = false) {
  return useQuery({
    queryKey: queryKeys.foods.barcode(barcode),
    queryFn: () => foodApi.searchByBarcode(barcode),
    enabled: enabled && !!barcode,
    staleTime: 60 * 60 * 1000, // 1 hour
  });
}

// Meal Hooks
export function useMealsByDate(date: Date) {
  const dateString = format(date, 'yyyy-MM-dd');
  const setDailyMeals = useAppStore(state => state.setDailyMeals);

  return useQuery({
    queryKey: queryKeys.meals.byDate(dateString),
    queryFn: () => mealApi.getMeals({ userId: '', date: dateString }),
    onSuccess: (meals) => {
      setDailyMeals(meals);
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

export function useCreateMeal() {
  const queryClient = useQueryClient();
  const selectedDate = useAppStore(state => state.selectedDate);
  const addMeal = useAppStore(state => state.addMeal);

  return useMutation({
    mutationFn: mealApi.createMeal,
    onSuccess: (meal) => {
      const dateString = format(selectedDate, 'yyyy-MM-dd');
      queryClient.invalidateQueries({ queryKey: queryKeys.meals.byDate(dateString) });
      queryClient.invalidateQueries({ queryKey: queryKeys.nutrition.daily(dateString) });
      addMeal(meal);
      toast.success('Meal added successfully');
    },
    onError: (error: any) => {
      toast.error(apiUtils.handleApiError(error));
    },
  });
}

export function useUpdateMeal() {
  const queryClient = useQueryClient();
  const selectedDate = useAppStore(state => state.selectedDate);
  const updateMeal = useAppStore(state => state.updateMeal);

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => mealApi.updateMeal(id, data),
    onSuccess: (meal) => {
      const dateString = format(selectedDate, 'yyyy-MM-dd');
      queryClient.invalidateQueries({ queryKey: queryKeys.meals.byDate(dateString) });
      queryClient.invalidateQueries({ queryKey: queryKeys.nutrition.daily(dateString) });
      updateMeal(meal.id, meal);
      toast.success('Meal updated successfully');
    },
    onError: (error: any) => {
      toast.error(apiUtils.handleApiError(error));
    },
  });
}

export function useDeleteMeal() {
  const queryClient = useQueryClient();
  const selectedDate = useAppStore(state => state.selectedDate);
  const deleteMeal = useAppStore(state => state.deleteMeal);

  return useMutation({
    mutationFn: mealApi.deleteMeal,
    onSuccess: (_, mealId) => {
      const dateString = format(selectedDate, 'yyyy-MM-dd');
      queryClient.invalidateQueries({ queryKey: queryKeys.meals.byDate(dateString) });
      queryClient.invalidateQueries({ queryKey: queryKeys.nutrition.daily(dateString) });
      deleteMeal(mealId);
      toast.success('Meal deleted successfully');
    },
    onError: (error: any) => {
      toast.error(apiUtils.handleApiError(error));
    },
  });
}

export function useDuplicateMeal() {
  const queryClient = useQueryClient();
  const selectedDate = useAppStore(state => state.selectedDate);

  return useMutation({
    mutationFn: ({ id, date }: { id: string; date?: string }) => 
      mealApi.duplicateMeal(id, date),
    onSuccess: () => {
      const dateString = format(selectedDate, 'yyyy-MM-dd');
      queryClient.invalidateQueries({ queryKey: queryKeys.meals.byDate(dateString) });
      queryClient.invalidateQueries({ queryKey: queryKeys.nutrition.daily(dateString) });
      toast.success('Meal duplicated successfully');
    },
    onError: (error: any) => {
      toast.error(apiUtils.handleApiError(error));
    },
  });
}

// Nutrition Hooks
export function useDailyNutrition(date: Date) {
  const dateString = format(date, 'yyyy-MM-dd');

  return useQuery({
    queryKey: queryKeys.nutrition.daily(dateString),
    queryFn: () => nutritionApi.getDailyNutrition(dateString),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

export function useNutritionTrends(period: 'week' | 'month' | 'year', startDate?: Date) {
  const startDateString = startDate ? format(startDate, 'yyyy-MM-dd') : undefined;

  return useQuery({
    queryKey: queryKeys.nutrition.trends(period, startDateString),
    queryFn: () => nutritionApi.getNutritionTrends(period, startDateString),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useWeeklyStats(weekStart: Date) {
  const weekStartString = format(weekStart, 'yyyy-MM-dd');

  return useQuery({
    queryKey: queryKeys.nutrition.weekly(weekStartString),
    queryFn: () => nutritionApi.getWeeklyStats(weekStartString),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

// Utility hooks
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = React.useState(value);

  React.useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}
