import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, Meal, Food, NutritionTotals, DailyNutrition } from '@/types';
import { format } from 'date-fns';
import { calculateMealNutrition, calculateDailyTotals } from '@/utils/nutrition';

interface AppState {
  // Authentication
  user: User | null;
  isAuthenticated: boolean;
  
  // Current state
  selectedDate: Date;
  dailyMeals: Meal[];
  dailyTotals: DailyNutrition | null;
  
  // Food search
  searchResults: Food[];
  searchLoading: boolean;
  
  // UI state
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setUser: (user: User | null) => void;
  setSelectedDate: (date: Date) => void;
  setDailyMeals: (meals: Meal[]) => void;
  addMeal: (meal: Meal) => void;
  updateMeal: (id: string, updates: Partial<Meal>) => void;
  deleteMeal: (id: string) => void;
  setSearchResults: (results: Food[]) => void;
  setSearchLoading: (loading: boolean) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  calculateDailyTotals: () => void;
  logout: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      isAuthenticated: false,
      selectedDate: new Date(),
      dailyMeals: [],
      dailyTotals: null,
      searchResults: [],
      searchLoading: false,
      isLoading: false,
      error: null,

      // Actions
      setUser: (user) => set({ user, isAuthenticated: !!user }),
      
      setSelectedDate: (date) => {
        set({ selectedDate: date });
        // Clear meals when date changes - they'll be refetched
        set({ dailyMeals: [], dailyTotals: null });
      },
      
      setDailyMeals: (meals) => {
        set({ dailyMeals: meals });
        get().calculateDailyTotals();
      },
      
      addMeal: (meal) => {
        const currentMeals = get().dailyMeals;
        const updatedMeals = [...currentMeals, meal];
        set({ dailyMeals: updatedMeals });
        get().calculateDailyTotals();
      },
      
      updateMeal: (id, updates) => {
        const currentMeals = get().dailyMeals;
        const updatedMeals = currentMeals.map(meal =>
          meal.id === id ? { ...meal, ...updates } : meal
        );
        set({ dailyMeals: updatedMeals });
        get().calculateDailyTotals();
      },
      
      deleteMeal: (id) => {
        const currentMeals = get().dailyMeals;
        const updatedMeals = currentMeals.filter(meal => meal.id !== id);
        set({ dailyMeals: updatedMeals });
        get().calculateDailyTotals();
      },
      
      setSearchResults: (results) => set({ searchResults: results }),
      setSearchLoading: (loading) => set({ searchLoading: loading }),
      setLoading: (loading) => set({ isLoading: loading }),
      setError: (error) => set({ error }),
      
      calculateDailyTotals: () => {
        const { dailyMeals, selectedDate } = get();
        const dateString = format(selectedDate, 'yyyy-MM-dd');
        
        if (dailyMeals.length === 0) {
          set({ dailyTotals: null });
          return;
        }
        
        const dailyTotals = calculateDailyTotals(dailyMeals, dateString);
        set({ dailyTotals });
      },
      
      logout: () => {
        set({
          user: null,
          isAuthenticated: false,
          dailyMeals: [],
          dailyTotals: null,
          searchResults: [],
          error: null,
        });
      },
    }),
    {
      name: 'nutrilog-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
