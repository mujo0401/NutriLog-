import React, { useState } from 'react';
import { Dashboard } from './Dashboard';
import { MealLogger } from './MealLogger';
import { FoodSearch } from './FoodSearch';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { Food } from '../types/food';
import { Meal } from '../types/meal';
import { mealService, CreateMealRequest } from '../services/mealService';

type View = 'dashboard' | 'add-meal' | 'search-foods';

export const MainApp: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [notification, setNotification] = useState<{
    message: string;
    type: 'success' | 'error';
  } | null>(null);

  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  const handleSaveMeal = async (mealData: Omit<Meal, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => {
    try {
      const createMealRequest: CreateMealRequest = {
        mealType: mealData.mealType,
        date: mealData.date,
        name: mealData.name,
        items: mealData.items.map(item => ({
          foodId: item.foodId,
          quantity: item.quantity
        }))
      };

      const response = await mealService.createMeal(createMealRequest);
      
      if (response.success) {
        showNotification('Meal saved successfully!', 'success');
        setCurrentView('dashboard');
      } else {
        showNotification(response.message || 'Failed to save meal', 'error');
      }
    } catch (error) {
      showNotification('An error occurred while saving the meal', 'error');
      console.error('Error saving meal:', error);
    }
  };

  const handleFoodSelect = (food: Food) => {
    // For demonstration purposes, we'll just show a notification
    // In a real app, you might want to add this to a quick-add meal or recent foods
    showNotification(`Selected ${food.name}`, 'success');
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <Dashboard
            onDateChange={(date) => console.log('Date changed:', date)}
            onAddMeal={() => setCurrentView('add-meal')}
          />
        );
      
      case 'add-meal':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-gray-900">Log Meal</h1>
              <Button
                variant="secondary"
                onClick={() => setCurrentView('dashboard')}
              >
                Back to Dashboard
              </Button>
            </div>
            <MealLogger
              onSave={handleSaveMeal}
              onCancel={() => setCurrentView('dashboard')}
            />
          </div>
        );
      
      case 'search-foods':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-gray-900">Search Foods</h1>
              <Button
                variant="secondary"
                onClick={() => setCurrentView('dashboard')}
              >
                Back to Dashboard
              </Button>
            </div>
            <Card className="p-6">
              <FoodSearch
                onFoodSelect={handleFoodSelect}
                className="mb-4"
              />
            </Card>
          </div>
        );
      
      default:
        return <div>Unknown view</div>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900">NutriLog</h1>
            </div>
            <div className="flex space-x-4">
              <Button
                variant={currentView === 'dashboard' ? 'primary' : 'ghost'}
                onClick={() => setCurrentView('dashboard')}
              >
                Dashboard
              </Button>
              <Button
                variant={currentView === 'add-meal' ? 'primary' : 'ghost'}
                onClick={() => setCurrentView('add-meal')}
              >
                Add Meal
              </Button>
              <Button
                variant={currentView === 'search-foods' ? 'primary' : 'ghost'}
                onClick={() => setCurrentView('search-foods')}
              >
                Search Foods
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-md shadow-lg max-w-sm ${
          notification.type === 'success' 
            ? 'bg-green-50 border border-green-200 text-green-800' 
            : 'bg-red-50 border border-red-200 text-red-800'
        }`}>
          <div className="flex items-center">
            <div className="flex-1">{notification.message}</div>
            <button
              onClick={() => setNotification(null)}
              className="ml-3 text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderCurrentView()}
      </main>
    </div>
  );
};
