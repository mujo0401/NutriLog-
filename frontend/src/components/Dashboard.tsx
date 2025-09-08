import React, { useState, useEffect } from 'react';
import { Calendar, TrendingUp, Target, Award } from 'lucide-react';
import { Card } from './ui/Card';
import { Button } from './ui/Button';

interface NutritionSummary {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sodium: number;
  sugar: number;
}

interface DailyAnalytics {
  date: string;
  summary: NutritionSummary;
  goals: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  mealCount: number;
}

interface WeeklyTrend {
  date: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

interface TopFood {
  name: string;
  brand?: string;
  frequency: number;
  totalCalories: number;
}

interface DashboardProps {
  onDateChange?: (date: string) => void;
  onAddMeal?: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onDateChange, onAddMeal }) => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [dailyAnalytics, setDailyAnalytics] = useState<DailyAnalytics | null>(null);
  const [weeklyTrend, setWeeklyTrend] = useState<WeeklyTrend[]>([]);
  const [topFoods, setTopFoods] = useState<TopFood[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, [selectedDate]);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      // This would normally fetch from your analytics API
      // For now, using mock data
      const mockDailyAnalytics: DailyAnalytics = {
        date: selectedDate,
        summary: {
          calories: 1847,
          protein: 89.5,
          carbs: 185.3,
          fat: 67.8,
          fiber: 28.4,
          sodium: 1650,
          sugar: 45.2
        },
        goals: {
          calories: 2000,
          protein: 100,
          carbs: 200,
          fat: 65
        },
        mealCount: 4
      };

      const mockWeeklyTrend: WeeklyTrend[] = [
        { date: '2024-01-15', calories: 1950, protein: 95, carbs: 190, fat: 70 },
        { date: '2024-01-16', calories: 1800, protein: 85, carbs: 175, fat: 65 },
        { date: '2024-01-17', calories: 2100, protein: 105, carbs: 210, fat: 75 },
        { date: '2024-01-18', calories: 1900, protein: 88, carbs: 185, fat: 68 },
        { date: '2024-01-19', calories: 1847, protein: 89.5, carbs: 185.3, fat: 67.8 },
      ];

      const mockTopFoods: TopFood[] = [
        { name: 'Chicken Breast', frequency: 5, totalCalories: 825 },
        { name: 'Brown Rice', frequency: 4, totalCalories: 440 },
        { name: 'Greek Yogurt', brand: 'Chobani', frequency: 3, totalCalories: 360 },
        { name: 'Banana', frequency: 6, totalCalories: 630 },
        { name: 'Almonds', frequency: 3, totalCalories: 495 }
      ];

      setDailyAnalytics(mockDailyAnalytics);
      setWeeklyTrend(mockWeeklyTrend);
      setTopFoods(mockTopFoods);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDateChange = (date: string) => {
    setSelectedDate(date);
    onDateChange?.(date);
  };

  const getProgressPercentage = (current: number, goal: number) => {
    return Math.min((current / goal) * 100, 100);
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 90) return 'text-green-600';
    if (percentage >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Nutrition Dashboard</h1>
          <p className="text-gray-600">Track your daily nutrition progress</p>
        </div>
        <div className="flex items-center space-x-3">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => handleDateChange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {onAddMeal && (
            <Button onClick={onAddMeal}>
              Add Meal
            </Button>
          )}
        </div>
      </div>

      {dailyAnalytics && (
        <>
          {/* Daily Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Calories</p>
                  <div className="flex items-baseline">
                    <p className="text-2xl font-semibold text-gray-900">
                      {dailyAnalytics.summary.calories.toFixed(0)}
                    </p>
                    <p className="ml-2 text-sm text-gray-500">
                      / {dailyAnalytics.goals.calories}
                    </p>
                  </div>
                  <div className="mt-2">
                    <div className="flex items-center">
                      <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${getProgressPercentage(dailyAnalytics.summary.calories, dailyAnalytics.goals.calories)}%` }}
                        ></div>
                      </div>
                      <span className={`text-sm font-medium ${getProgressColor(getProgressPercentage(dailyAnalytics.summary.calories, dailyAnalytics.goals.calories))}`}>
                        {getProgressPercentage(dailyAnalytics.summary.calories, dailyAnalytics.goals.calories).toFixed(0)}%
                      </span>
                    </div>
                  </div>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <Target className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Protein</p>
                  <div className="flex items-baseline">
                    <p className="text-2xl font-semibold text-gray-900">
                      {dailyAnalytics.summary.protein.toFixed(1)}g
                    </p>
                    <p className="ml-2 text-sm text-gray-500">
                      / {dailyAnalytics.goals.protein}g
                    </p>
                  </div>
                  <div className="mt-2">
                    <div className="flex items-center">
                      <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
                        <div
                          className="bg-green-600 h-2 rounded-full"
                          style={{ width: `${getProgressPercentage(dailyAnalytics.summary.protein, dailyAnalytics.goals.protein)}%` }}
                        ></div>
                      </div>
                      <span className={`text-sm font-medium ${getProgressColor(getProgressPercentage(dailyAnalytics.summary.protein, dailyAnalytics.goals.protein))}`}>
                        {getProgressPercentage(dailyAnalytics.summary.protein, dailyAnalytics.goals.protein).toFixed(0)}%
                      </span>
                    </div>
                  </div>
                </div>
                <div className="p-3 bg-green-100 rounded-full">
                  <Award className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Carbs</p>
                  <div className="flex items-baseline">
                    <p className="text-2xl font-semibold text-gray-900">
                      {dailyAnalytics.summary.carbs.toFixed(1)}g
                    </p>
                    <p className="ml-2 text-sm text-gray-500">
                      / {dailyAnalytics.goals.carbs}g
                    </p>
                  </div>
                  <div className="mt-2">
                    <div className="flex items-center">
                      <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
                        <div
                          className="bg-yellow-600 h-2 rounded-full"
                          style={{ width: `${getProgressPercentage(dailyAnalytics.summary.carbs, dailyAnalytics.goals.carbs)}%` }}
                        ></div>
                      </div>
                      <span className={`text-sm font-medium ${getProgressColor(getProgressPercentage(dailyAnalytics.summary.carbs, dailyAnalytics.goals.carbs))}`}>
                        {getProgressPercentage(dailyAnalytics.summary.carbs, dailyAnalytics.goals.carbs).toFixed(0)}%
                      </span>
                    </div>
                  </div>
                </div>
                <div className="p-3 bg-yellow-100 rounded-full">
                  <TrendingUp className="h-6 w-6 text-yellow-600" />
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Fat</p>
                  <div className="flex items-baseline">
                    <p className="text-2xl font-semibold text-gray-900">
                      {dailyAnalytics.summary.fat.toFixed(1)}g
                    </p>
                    <p className="ml-2 text-sm text-gray-500">
                      / {dailyAnalytics.goals.fat}g
                    </p>
                  </div>
                  <div className="mt-2">
                    <div className="flex items-center">
                      <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
                        <div
                          className="bg-purple-600 h-2 rounded-full"
                          style={{ width: `${getProgressPercentage(dailyAnalytics.summary.fat, dailyAnalytics.goals.fat)}%` }}
                        ></div>
                      </div>
                      <span className={`text-sm font-medium ${getProgressColor(getProgressPercentage(dailyAnalytics.summary.fat, dailyAnalytics.goals.fat))}`}>
                        {getProgressPercentage(dailyAnalytics.summary.fat, dailyAnalytics.goals.fat).toFixed(0)}%
                      </span>
                    </div>
                  </div>
                </div>
                <div className="p-3 bg-purple-100 rounded-full">
                  <Calendar className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </Card>
          </div>

          {/* Weekly Trend and Top Foods */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Weekly Trend</h3>
              <div className="space-y-3">
                {weeklyTrend.map((day) => (
                  <div key={day.date} className="flex items-center justify-between py-2">
                    <div className="text-sm text-gray-600">
                      {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                    </div>
                    <div className="flex items-center space-x-4 text-sm">
                      <span className="text-blue-600">{day.calories} cal</span>
                      <span className="text-green-600">{day.protein}g protein</span>
                      <span className="text-yellow-600">{day.carbs}g carbs</span>
                      <span className="text-purple-600">{day.fat}g fat</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Top Foods This Week</h3>
              <div className="space-y-3">
                {topFoods.map((food, index) => (
                  <div key={index} className="flex items-center justify-between py-2">
                    <div>
                      <div className="font-medium text-gray-900">{food.name}</div>
                      {food.brand && (
                        <div className="text-sm text-gray-500">{food.brand}</div>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-900">{food.frequency}x</div>
                      <div className="text-xs text-gray-500">{food.totalCalories} cal</div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Additional Nutrition Details */}
          <Card className="p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Additional Nutrition</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">{dailyAnalytics.summary.fiber.toFixed(1)}g</div>
                <div className="text-sm text-gray-500">Fiber</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">{dailyAnalytics.summary.sodium.toFixed(0)}mg</div>
                <div className="text-sm text-gray-500">Sodium</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-pink-600">{dailyAnalytics.summary.sugar.toFixed(1)}g</div>
                <div className="text-sm text-gray-500">Sugar</div>
              </div>
            </div>
          </Card>
        </>
      )}
    </div>
  );
};
