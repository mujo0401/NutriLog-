import React from 'react';
import { Calendar, Plus } from 'lucide-react';
import { format } from 'date-fns';
import { useAppStore } from '../store';
import { MealLogger } from '../components/MealLogger';
import { Button } from '../components/ui/Button';
import { mealService, CreateMealRequest } from '../services/mealService';
import { toast } from 'react-hot-toast';

export default function MealsPage() {
  const { selectedDate, setSelectedDate, dailyMeals } = useAppStore();
  const [showMealLogger, setShowMealLogger] = React.useState(false);

  const handleDateChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const date = new Date(event.target.value);
    setSelectedDate(date);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Meal Tracking</h1>
          <p className="text-gray-600 mt-1">Log and track your daily meals</p>
        </div>
        
        <Button 
          onClick={() => setShowMealLogger(true)}
          className="flex items-center"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Meal
        </Button>
      </div>

      {/* Date Selector */}
      <div className="bg-white rounded-lg border p-4">
        <div className="flex items-center space-x-4">
          <Calendar className="h-5 w-5 text-gray-500" />
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Select Date
            </label>
            <input
              type="date"
              value={format(selectedDate, 'yyyy-MM-dd')}
              onChange={handleDateChange}
              className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>
          <div className="text-sm text-gray-500">
            {dailyMeals.length} meal{dailyMeals.length !== 1 ? 's' : ''} logged
          </div>
        </div>
      </div>

      {/* Meals List */}
      <div className="space-y-4">
        {dailyMeals.length === 0 ? (
          <div className="bg-white rounded-lg border p-8 text-center">
            <div className="flex flex-col items-center">
              <div className="bg-gray-100 rounded-full p-4 mb-4">
                <Plus className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No meals logged yet
              </h3>
              <p className="text-gray-600 mb-4">
                Start tracking your nutrition by adding your first meal
              </p>
              <Button 
                onClick={() => setShowMealLogger(true)}
                className="flex items-center"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Meal
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {dailyMeals.map((meal) => (
              <div key={meal.id} className="bg-white rounded-lg border p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {meal.mealType.charAt(0).toUpperCase() + meal.mealType.slice(1)}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {format(new Date(meal.date), 'MMM d, yyyy')}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-semibold text-gray-900">
                      {Math.round(meal.items?.reduce((total, item) => {
                        const calories = item.food ? 
                          (item.food.caloriesPer100g * item.quantity) / 100 : 0;
                        return total + calories;
                      }, 0) || 0)} cal
                    </div>
                    <div className="text-sm text-gray-600">
                      P: {Math.round(meal.items?.reduce((total, item) => {
                        const protein = item.food ? 
                          (item.food.proteinPer100g * item.quantity) / 100 : 0;
                        return total + protein;
                      }, 0) || 0)}g • 
                      C: {Math.round(meal.items?.reduce((total, item) => {
                        const carbs = item.food ? 
                          (item.food.carbsPer100g * item.quantity) / 100 : 0;
                        return total + carbs;
                      }, 0) || 0)}g • 
                      F: {Math.round(meal.items?.reduce((total, item) => {
                        const fat = item.food ? 
                          (item.food.fatPer100g * item.quantity) / 100 : 0;
                        return total + fat;
                      }, 0) || 0)}g
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  {meal.items?.map((item, index) => (
                    <div key={index} className="flex justify-between items-center py-2 border-t border-gray-100 first:border-t-0">
                      <div>
                        <span className="font-medium text-gray-900">
                          {item.food?.name || 'Unknown Food'}
                        </span>
                        <span className="text-gray-600 ml-2">
                          {item.quantity} {item.unit}
                        </span>
                      </div>
                      <div className="text-sm text-gray-600">
                        {Math.round(item.food ? (item.food.caloriesPer100g * item.quantity) / 100 : 0)} cal
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Meal Logger Modal */}
      {showMealLogger && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-xl font-semibold text-gray-900">Add Meal</h2>
              <button
                onClick={() => setShowMealLogger(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
              <MealLogger 
                onSave={async (meal) => {
                  try {
                    console.log('Saving meal:', meal);
                    
                    // Convert the meal data to the format expected by the API
                    const createMealRequest: CreateMealRequest = {
                      type: meal.mealType,
                      date: meal.date,
                      name: meal.name,
                      items: meal.items.map(item => ({
                        foodId: item.foodId,
                        quantity: item.quantity,
                        unit: item.unit
                      }))
                    };

                    const response = await mealService.createMeal(createMealRequest);
                    
                    if (response.success) {
                      toast.success('Meal saved successfully!');
                      setShowMealLogger(false);
                      // Optionally refresh the meals list here
                    } else {
                      toast.error(response.message || 'Failed to save meal');
                    }
                  } catch (error) {
                    console.error('Error saving meal:', error);
                    toast.error('An error occurred while saving the meal');
                  }
                }}
                onCancel={() => setShowMealLogger(false)} 
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
