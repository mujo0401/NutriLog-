// Main Dashboard Component - Overview of daily nutrition and goals
import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { format, subDays, isToday } from 'date-fns';
import { CalendarIcon, TrendingUpIcon, Activity, Target, Utensils } from 'lucide-react';
import { Card } from '../ui/Card.tsx';
import { Button } from '../ui/Button.tsx';
import { mealService } from '../../services/mealService.ts';

interface DashboardData {
  meals: any[];
  totalCalories: number;
  goals: {
    dailyCalories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  progress: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
}

export const Dashboard: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  // Fetch dashboard data
  const { data: dashboardData, isLoading, error } = useQuery({
    queryKey: ['dashboard', format(selectedDate, 'yyyy-MM-dd')],
    queryFn: async (): Promise<DashboardData> => {
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      
      // Fetch meals for the selected date
      const mealsResponse = await mealService.getMeals({
        startDate: dateStr,
        endDate: dateStr
      });
      
      const meals = mealsResponse.data?.data || [];
      
      // Calculate totals
      const totalCalories = meals.reduce((sum: number, meal: any) => 
        sum + (meal.calories || 0), 0);
      
      const totalProtein = meals.reduce((sum: number, meal: any) => 
        sum + (meal.protein || 0), 0);
        
      const totalCarbs = meals.reduce((sum: number, meal: any) => 
        sum + (meal.carbohydrates || 0), 0);
        
      const totalFat = meals.reduce((sum: number, meal: any) => 
        sum + (meal.fat || 0), 0);

      // Mock goals (in real app, these would come from user settings)
      const goals = {
        dailyCalories: 2000,
        protein: 150,
        carbs: 250,
        fat: 67
      };

      return {
        meals,
        totalCalories,
        goals,
        progress: {
          calories: totalCalories,
          protein: totalProtein,
          carbs: totalCarbs,
          fat: totalFat
        }
      };
    }
  });

  const formatDate = (date: Date) => {
    if (isToday(date)) return 'Today';
    return format(date, 'MMM d, yyyy');
  };

  const getProgressPercentage = (current: number, target: number) => {
    return Math.min(Math.round((current / target) * 100), 100);
  };

  const navigateDate = (direction: 'prev' | 'next') => {
    const newDate = direction === 'prev' 
      ? subDays(selectedDate, 1)
      : new Date(selectedDate.getTime() + 24 * 60 * 60 * 1000);
    setSelectedDate(newDate);
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <Card className="p-6 text-center">
          <p className="text-red-600">Error loading dashboard data</p>
          <Button 
            onClick={() => window.location.reload()} 
            className="mt-4"
            variant="primary"
          >
            Retry
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header with date navigation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h1 className="text-2xl font-bold text-gray-900">
            Dashboard
          </h1>
          <div className="flex items-center space-x-2 text-gray-600">
            <CalendarIcon className="w-4 h-4" />
            <span className="text-sm font-medium">
              {formatDate(selectedDate)}
            </span>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button
            onClick={() => navigateDate('prev')}
            variant="ghost"
            size="sm"
          >
            ←
          </Button>
          <Button
            onClick={() => setSelectedDate(new Date())}
            variant="ghost"
            size="sm"
            disabled={isToday(selectedDate)}
          >
            Today
          </Button>
          <Button
            onClick={() => navigateDate('next')}
            variant="ghost"
            size="sm"
          >
            →
          </Button>
        </div>
      </div>

      {/* Nutrition Overview Cards */}
      {dashboardData && (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {/* Calories Card */}
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Calories</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {dashboardData.progress.calories}
                  </p>
                  <p className="text-xs text-gray-500">
                    of {dashboardData.goals.dailyCalories} goal
                  </p>
                </div>
                <Activity className="w-8 h-8 text-blue-500" />
              </div>
              <div className="mt-4">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                    style={{
                      width: `${getProgressPercentage(
                        dashboardData.progress.calories,
                        dashboardData.goals.dailyCalories
                      )}%`
                    }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {getProgressPercentage(
                    dashboardData.progress.calories,
                    dashboardData.goals.dailyCalories
                  )}% complete
                </p>
              </div>
            </Card>

            {/* Protein Card */}
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Protein</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {Math.round(dashboardData.progress.protein)}g
                  </p>
                  <p className="text-xs text-gray-500">
                    of {dashboardData.goals.protein}g goal
                  </p>
                </div>
                <TrendingUpIcon className="w-8 h-8 text-green-500" />
              </div>
              <div className="mt-4">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-500 h-2 rounded-full transition-all duration-300"
                    style={{
                      width: `${getProgressPercentage(
                        dashboardData.progress.protein,
                        dashboardData.goals.protein
                      )}%`
                    }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {getProgressPercentage(
                    dashboardData.progress.protein,
                    dashboardData.goals.protein
                  )}% complete
                </p>
              </div>
            </Card>

            {/* Carbs Card */}
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Carbs</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {Math.round(dashboardData.progress.carbs)}g
                  </p>
                  <p className="text-xs text-gray-500">
                    of {dashboardData.goals.carbs}g goal
                  </p>
                </div>
                <Target className="w-8 h-8 text-orange-500" />
              </div>
              <div className="mt-4">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-orange-500 h-2 rounded-full transition-all duration-300"
                    style={{
                      width: `${getProgressPercentage(
                        dashboardData.progress.carbs,
                        dashboardData.goals.carbs
                      )}%`
                    }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {getProgressPercentage(
                    dashboardData.progress.carbs,
                    dashboardData.goals.carbs
                  )}% complete
                </p>
              </div>
            </Card>

            {/* Fat Card */}
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Fat</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {Math.round(dashboardData.progress.fat)}g
                  </p>
                  <p className="text-xs text-gray-500">
                    of {dashboardData.goals.fat}g goal
                  </p>
                </div>
                <Utensils className="w-8 h-8 text-purple-500" />
              </div>
              <div className="mt-4">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-purple-500 h-2 rounded-full transition-all duration-300"
                    style={{
                      width: `${getProgressPercentage(
                        dashboardData.progress.fat,
                        dashboardData.goals.fat
                      )}%`
                    }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {getProgressPercentage(
                    dashboardData.progress.fat,
                    dashboardData.goals.fat
                  )}% complete
                </p>
              </div>
            </Card>
          </div>

          {/* Recent Meals */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Today's Meals
            </h2>
            {dashboardData.meals.length > 0 ? (
              <div className="space-y-3">
                {dashboardData.meals.map((meal: any, index: number) => (
                  <div
                    key={meal.id || index}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div>
                      <p className="font-medium text-gray-900">
                        {meal.name || `Meal ${index + 1}`}
                      </p>
                      <p className="text-sm text-gray-500">
                        {format(new Date(meal.timestamp || meal.createdAt), 'h:mm a')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">
                        {meal.calories || 0} cal
                      </p>
                      <p className="text-sm text-gray-500">
                        P: {Math.round(meal.protein || 0)}g | 
                        C: {Math.round(meal.carbohydrates || 0)}g | 
                        F: {Math.round(meal.fat || 0)}g
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Utensils className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 mb-4">No meals logged for this day</p>
                <Button 
                  variant="primary"
                  onClick={() => window.location.href = '/meals'}
                >
                  Log Your First Meal
                </Button>
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
};
