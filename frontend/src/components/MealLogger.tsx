import React, { useState } from 'react';
import { Trash2, Edit, Save, X } from 'lucide-react';
import { Meal, MealItem, MealType } from '../types/meal';
import { Food } from '../types/food';
import { FoodSearch } from './FoodSearch';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Card } from './ui/Card';

interface MealLoggerProps {
  initialMeal?: Meal;
  onSave: (meal: Omit<Meal, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onCancel?: () => void;
}

export const MealLogger: React.FC<MealLoggerProps> = ({ initialMeal, onSave, onCancel }) => {
  const [mealType, setMealType] = useState<MealType>(initialMeal?.mealType || 'breakfast');
  const [mealItems, setMealItems] = useState<MealItem[]>(initialMeal?.items || []);
  const [date, setDate] = useState(
    initialMeal?.date ? new Date(initialMeal.date).toISOString().split('T')[0] : 
    new Date().toISOString().split('T')[0]
  );
  const [isLoading, setIsLoading] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);

  const addFoodToMeal = (food: Food, quantity: number = food.servingSizeAmount) => {
    const calories = (food.caloriesPer100g * quantity) / 100;
    const protein = (food.proteinPer100g * quantity) / 100;
    const carbs = (food.carbsPer100g * quantity) / 100;
    const fat = (food.fatPer100g * quantity) / 100;
    const fiber = ((food.fiberPer100g || 0) * quantity) / 100;
    const sodium = ((food.sodiumPer100g || 0) * quantity) / 100;
    const sugar = ((food.sugarPer100g || 0) * quantity) / 100;

    const newItem: MealItem = {
      id: Date.now().toString(), // Temporary ID for new items
      mealId: '', // Will be set when meal is saved
      foodId: food.id,
      food,
      quantity,
      unit: food.servingSizeUnit,
      caloriesConsumed: calories,
      proteinConsumed: protein,
      carbsConsumed: carbs,
      fatConsumed: fat,
      fiberConsumed: fiber,
      sodiumConsumed: sodium,
      sugarConsumed: sugar,
      createdAt: new Date().toISOString()
    };
    setMealItems(prev => [...prev, newItem]);
  };

  const updateMealItem = (itemId: string, quantity: number) => {
    setMealItems(prev => prev.map(item => 
      item.id === itemId ? { ...item, quantity } : item
    ));
    setEditingItemId(null);
  };

  const removeMealItem = (itemId: string) => {
    setMealItems(prev => prev.filter(item => item.id !== itemId));
  };

  const calculateNutrition = () => {
    return mealItems.reduce((totals, item) => {
      const multiplier = item.quantity / 100; // Convert to per 100g basis
      return {
        calories: totals.calories + (item.food.caloriesPer100g * multiplier),
        protein: totals.protein + (item.food.proteinPer100g * multiplier),
        carbs: totals.carbs + (item.food.carbsPer100g * multiplier),
        fat: totals.fat + (item.food.fatPer100g * multiplier),
        fiber: totals.fiber + ((item.food.fiberPer100g || 0) * multiplier),
        sodium: totals.sodium + ((item.food.sodiumPer100g || 0) * multiplier),
        sugar: totals.sugar + ((item.food.sugarPer100g || 0) * multiplier),
      };
    }, {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0,
      sodium: 0,
      sugar: 0,
    });
  };

  const handleSave = async () => {
    if (mealItems.length === 0) return;
    
    setIsLoading(true);
    try {
      await onSave({
        mealType: mealType,
        date: new Date(date).toISOString(),
        name: `${mealType.charAt(0).toUpperCase() + mealType.slice(1)} - ${new Date(date).toLocaleDateString()}`,
        items: mealItems
      });
    } catch (error) {
      console.error('Failed to save meal:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const nutrition = calculateNutrition();

  return (
    <div className="space-y-6">
      {/* Meal Header */}
      <Card className="p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Meal Type
            </label>
            <select
              value={mealType}
              onChange={(e) => setMealType(e.target.value as MealType)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="breakfast">Breakfast</option>
              <option value="lunch">Lunch</option>
              <option value="dinner">Dinner</option>
              <option value="snack">Snack</option>
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date
            </label>
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
        </div>
      </Card>

      {/* Food Search */}
      <Card className="p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Add Foods</h3>
        <FoodSearch
          onFoodSelect={(food) => addFoodToMeal(food)}
          className="mb-4"
        />
      </Card>

      {/* Meal Items */}
      {mealItems.length > 0 && (
        <Card className="p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Meal Items</h3>
          <div className="space-y-3">
            {mealItems.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-gray-900 truncate">
                    {item.food.name}
                  </div>
                  {item.food.brand && (
                    <div className="text-sm text-gray-500 truncate">
                      {item.food.brand}
                    </div>
                  )}
                  <div className="text-xs text-gray-400">
                    {((item.food.caloriesPer100g * item.quantity) / 100).toFixed(0)} cal
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {editingItemId === item.id ? (
                    <div className="flex items-center space-x-2">
                      <Input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => updateMealItem(item.id, parseFloat(e.target.value) || 0)}
                        className="w-20 text-sm"
                        step="0.1"
                        min="0"
                      />
                      <span className="text-sm text-gray-500">{item.food.servingSizeUnit}</span>
                      <Button
                        size="sm"
                        onClick={() => setEditingItemId(null)}
                        className="p-1"
                      >
                        <Save className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setEditingItemId(null)}
                        className="p-1"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium">
                        {item.quantity} {item.food.servingSizeUnit}
                      </span>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setEditingItemId(item.id)}
                        className="p-1"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => removeMealItem(item.id)}
                        className="p-1 text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Nutrition Summary */}
      {mealItems.length > 0 && (
        <Card className="p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Nutrition Summary</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {nutrition.calories.toFixed(0)}
              </div>
              <div className="text-sm text-gray-500">Calories</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {nutrition.protein.toFixed(1)}g
              </div>
              <div className="text-sm text-gray-500">Protein</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">
                {nutrition.carbs.toFixed(1)}g
              </div>
              <div className="text-sm text-gray-500">Carbs</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {nutrition.fat.toFixed(1)}g
              </div>
              <div className="text-sm text-gray-500">Fat</div>
            </div>
          </div>
        </Card>
      )}

      {/* Actions */}
      <div className="flex justify-end space-x-3">
        {onCancel && (
          <Button
            variant="secondary"
            onClick={onCancel}
            disabled={isLoading}
          >
            Cancel
          </Button>
        )}
        <Button
          onClick={handleSave}
          disabled={mealItems.length === 0 || isLoading}
        >
          {isLoading ? 'Saving...' : 'Save Meal'}
        </Button>
      </div>
    </div>
  );
};
