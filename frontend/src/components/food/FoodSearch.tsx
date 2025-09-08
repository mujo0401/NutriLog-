import React, { useState, useCallback } from 'react';
import { Search, Plus } from 'lucide-react';
import { useDebounce } from '../../hooks/useDebounce.ts';
import { foodService } from '../../services/foodService.ts';
import { Food } from '../../types/food.ts';
import { Button } from '../ui/Button.tsx';
import { Input } from '../ui/Input.tsx';
import { LoadingSpinner } from '../ui/LoadingSpinner.tsx';

interface FoodSearchProps {
  onFoodSelect: (food: Food) => void;
  className?: string;
}

export const FoodSearch: React.FC<FoodSearchProps> = ({ 
  onFoodSelect, 
  className = '' 
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Food[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const debouncedQuery = useDebounce(query, 300);

  const searchFoods = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim() || searchQuery.length < 2) {
      setResults([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await foodService.searchFoods({
        query: searchQuery,
        page: 1,
        limit: 20
      });
      setResults(response.data.data);
    } catch (err) {
      setError('Failed to search foods. Please try again.');
      console.error('Food search error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    searchFoods(debouncedQuery);
  }, [debouncedQuery, searchFoods]);

  const handleInputChange = (value: string) => {
    setQuery(value);
  };

  const handleFoodSelect = (food: Food) => {
    onFoodSelect(food);
    setQuery('');
    setResults([]);
  };

  const formatNutrition = (food: Food) => {
    const calories = food.caloriesPer100g || 0;
    const protein = food.proteinPer100g || 0;
    const carbs = food.carbsPer100g || 0;
    const fat = food.fatPer100g || 0;

    return `${Math.round(calories)} cal • ${Math.round(protein)}p • ${Math.round(carbs)}c • ${Math.round(fat)}f`;
  };

  return (
    <div className={`relative ${className}`}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <Input
          type="text"
          placeholder="Search foods..."
          value={query}
          onChange={(e) => handleInputChange(e.target.value)}
          className="pl-10"
        />
      </div>

      {error && (
        <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      )}

      {loading && (
        <div className="mt-2 flex justify-center p-4">
          <LoadingSpinner />
        </div>
      )}

      {results.length > 0 && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-96 overflow-y-auto">
          {results.map((food) => (
            <div
              key={food.id}
              className="p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
              onClick={() => handleFoodSelect(food)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-medium text-gray-900 truncate">
                    {food.name}
                  </h4>
                  {food.brand && (
                    <p className="text-xs text-gray-500 mt-1">{food.brand}</p>
                  )}
                  <p className="text-xs text-gray-600 mt-1">
                    {formatNutrition(food)} per 100g
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                      {food.source || 'local'}
                    </span>
                    <span className="text-xs text-gray-500">
                      {food.servingSizeAmount}
                      {food.servingSizeUnit}
                    </span>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleFoodSelect(food);
                  }}
                  className="ml-2 flex-shrink-0"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {query.length >= 2 && results.length === 0 && !loading && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-white border border-gray-200 rounded-md shadow-lg p-4 text-center">
          <p className="text-gray-500 text-sm">No foods found for "{query}"</p>
        </div>
      )}
    </div>
  );
};
