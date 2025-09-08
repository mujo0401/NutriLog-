import React, { useState, useEffect, useCallback } from 'react';
import { Search, Plus, Loader2 } from 'lucide-react';
import { Food } from '../types/food';
import { foodService } from '../services/foodService';
import { useDebounce } from '../hooks/useDebounce';
import { Input } from './ui/Input';
import { Card } from './ui/Card';

interface FoodSearchProps {
  onFoodSelect: (food: Food) => void;
  className?: string;
}

export const FoodSearch: React.FC<FoodSearchProps> = ({ onFoodSelect, className }) => {
  const [query, setQuery] = useState('');
  const [foods, setFoods] = useState<Food[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showResults, setShowResults] = useState(false);
  
  const debouncedQuery = useDebounce(query, 300);

  const searchFoods = useCallback(async (searchQuery: string) => {
    const trimmedQuery = searchQuery.trim();
    if (!trimmedQuery || trimmedQuery.length < 1) {
      setFoods([]);
      setShowResults(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    
    try {
      const results = await foodService.searchFoods({ query: trimmedQuery });
      console.log('Food search results:', results);
      console.log('Food search results.data:', results.data);
      // Backend returns { success: true, data: Food[], pagination: {...} }
      // So results.data is the array of foods directly
      const foodsData = results.data || [];
      setFoods(foodsData);
      setShowResults(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to search foods');
      setFoods([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    searchFoods(debouncedQuery);
  }, [debouncedQuery, searchFoods]);

  const handleFoodSelect = (food: Food) => {
    onFoodSelect(food);
    setQuery('');
    setFoods([]);
    setShowResults(false);
  };

  const handleInputFocus = () => {
    if (foods && foods.length > 0) {
      setShowResults(true);
    }
  };

  const handleInputBlur = () => {
    // Delay hiding results to allow for clicking on food items
    setTimeout(() => setShowResults(false), 200);
  };

  return (
    <div className={`relative ${className}`}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
        <Input
          type="text"
          placeholder="Search for foods..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={handleInputFocus}
          onBlur={handleInputBlur}
          className="pl-10 pr-10"
        />
        {isLoading && (
          <Loader2 className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 animate-spin" />
        )}
      </div>

      {showResults && (
        <Card className="absolute top-full left-0 right-0 mt-1 max-h-96 overflow-y-auto z-50 shadow-lg">
          {error ? (
            <div className="p-3 text-red-600 text-sm">
              {error}
            </div>
          ) : (foods?.length === 0 || !foods) && debouncedQuery ? (
            <div className="p-3 text-gray-500 text-sm text-center">
              No foods found for "{debouncedQuery}"
            </div>
          ) : (
            <div className="max-h-96 overflow-y-auto">
              {foods?.map((food) => (
                <div
                  key={food.id}
                  className="flex items-center justify-between p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                  onClick={() => handleFoodSelect(food)}
                >
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-gray-900 truncate">
                      {food.name}
                    </div>
                    {food.brand && (
                      <div className="text-sm text-gray-500 truncate">
                        {food.brand}
                      </div>
                    )}
                    <div className="text-xs text-gray-400 mt-1">
                      {(food.caloriesPer100g * food.servingSizeAmount / 100).toFixed(0)} cal per {food.servingSizeAmount} {food.servingSizeUnit}
                    </div>
                  </div>
                  <Plus className="h-4 w-4 text-gray-400 flex-shrink-0 ml-2" />
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
};
