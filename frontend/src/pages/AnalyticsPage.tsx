import React from 'react';
import { TrendingUp, Calendar, Target, BarChart3 } from 'lucide-react';
import { format, startOfWeek, endOfWeek, eachDayOfInterval } from 'date-fns';
import { useAppStore } from '../store';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

export default function AnalyticsPage() {
  const { selectedDate, user } = useAppStore();
  const [timeRange, setTimeRange] = React.useState<'week' | 'month' | 'year'>('week');

  // Mock data for demonstration
  const weeklyData = React.useMemo(() => {
    const start = startOfWeek(selectedDate);
    const end = endOfWeek(selectedDate);
    const days = eachDayOfInterval({ start, end });
    
    return days.map(day => ({
      date: day,
      calories: Math.floor(Math.random() * 600) + 1800,
      protein: Math.floor(Math.random() * 50) + 100,
      carbs: Math.floor(Math.random() * 100) + 200,
      fat: Math.floor(Math.random() * 30) + 70,
    }));
  }, [selectedDate]);

  const averages = React.useMemo(() => {
    return {
      calories: Math.round(weeklyData.reduce((sum, day) => sum + day.calories, 0) / weeklyData.length),
      protein: Math.round(weeklyData.reduce((sum, day) => sum + day.protein, 0) / weeklyData.length),
      carbs: Math.round(weeklyData.reduce((sum, day) => sum + day.carbs, 0) / weeklyData.length),
      fat: Math.round(weeklyData.reduce((sum, day) => sum + day.fat, 0) / weeklyData.length),
    };
  }, [weeklyData]);

  const goals = {
    calories: user?.dailyCalorieGoal || 2000,
    protein: user?.dailyProteinGoal || 150,
    carbs: user?.dailyCarbGoal || 250,
    fat: user?.dailyFatGoal || 80,
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Nutrition Analytics</h1>
          <p className="text-gray-600 mt-1">Track your progress and identify patterns</p>
        </div>
        
        <div className="flex space-x-2">
          {(['week', 'month', 'year'] as const).map((range) => (
            <Button
              key={range}
              variant={timeRange === range ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setTimeRange(range)}
            >
              {range.charAt(0).toUpperCase() + range.slice(1)}
            </Button>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <TrendingUp className="h-8 w-8 text-emerald-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Avg Daily Calories</p>
              <p className="text-2xl font-semibold text-gray-900">{averages.calories}</p>
              <p className="text-sm text-emerald-600">
                {((averages.calories / goals.calories) * 100).toFixed(0)}% of goal
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Target className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Avg Daily Protein</p>
              <p className="text-2xl font-semibold text-gray-900">{averages.protein}g</p>
              <p className="text-sm text-blue-600">
                {((averages.protein / goals.protein) * 100).toFixed(0)}% of goal
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <BarChart3 className="h-8 w-8 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Avg Daily Carbs</p>
              <p className="text-2xl font-semibold text-gray-900">{averages.carbs}g</p>
              <p className="text-sm text-yellow-600">
                {((averages.carbs / goals.carbs) * 100).toFixed(0)}% of goal
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Calendar className="h-8 w-8 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Avg Daily Fat</p>
              <p className="text-2xl font-semibold text-gray-900">{averages.fat}g</p>
              <p className="text-sm text-purple-600">
                {((averages.fat / goals.fat) * 100).toFixed(0)}% of goal
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Weekly Chart */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Weekly Progress</h2>
        <div className="space-y-4">
          {weeklyData.map((day, index) => (
            <div key={index} className="flex items-center space-x-4">
              <div className="w-20 text-sm text-gray-600">
                {format(day.date, 'EEE d')}
              </div>
              <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Calories</span>
                  <span className="text-sm text-gray-600">{day.calories}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-emerald-600 h-2 rounded-full"
                    style={{ width: `${Math.min((day.calories / goals.calories) * 100, 100)}%` }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Nutrition Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Macronutrient Distribution</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-4 h-4 bg-blue-500 rounded mr-2"></div>
                <span className="text-sm">Protein</span>
              </div>
              <span className="text-sm font-medium">
                {((averages.protein * 4) / (averages.calories) * 100).toFixed(0)}%
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-4 h-4 bg-yellow-500 rounded mr-2"></div>
                <span className="text-sm">Carbohydrates</span>
              </div>
              <span className="text-sm font-medium">
                {((averages.carbs * 4) / (averages.calories) * 100).toFixed(0)}%
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-4 h-4 bg-purple-500 rounded mr-2"></div>
                <span className="text-sm">Fat</span>
              </div>
              <span className="text-sm font-medium">
                {((averages.fat * 9) / (averages.calories) * 100).toFixed(0)}%
              </span>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Goal Achievement</h2>
          <div className="space-y-4">
            {[
              { name: 'Calories', value: averages.calories, goal: goals.calories, color: 'emerald' },
              { name: 'Protein', value: averages.protein, goal: goals.protein, color: 'blue' },
              { name: 'Carbs', value: averages.carbs, goal: goals.carbs, color: 'yellow' },
              { name: 'Fat', value: averages.fat, goal: goals.fat, color: 'purple' },
            ].map((nutrient) => (
              <div key={nutrient.name} className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm font-medium">{nutrient.name}</span>
                  <span className="text-sm text-gray-600">
                    {nutrient.value} / {nutrient.goal}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`bg-${nutrient.color}-500 h-2 rounded-full`}
                    style={{ width: `${Math.min((nutrient.value / nutrient.goal) * 100, 100)}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
