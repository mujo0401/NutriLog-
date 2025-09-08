import React from 'react';
import { User, Target, Shield } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { useAppStore } from '../store';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

const profileSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  dailyCalorieGoal: z.number().min(1000, 'Minimum 1000 calories').max(5000, 'Maximum 5000 calories'),
  dailyProteinGoal: z.number().min(50, 'Minimum 50g protein').max(300, 'Maximum 300g protein'),
  dailyCarbGoal: z.number().min(50, 'Minimum 50g carbs').max(500, 'Maximum 500g carbs'),
  dailyFatGoal: z.number().min(20, 'Minimum 20g fat').max(200, 'Maximum 200g fat'),
});

type ProfileForm = z.infer<typeof profileSchema>;

export default function ProfilePage() {
  const { user, setUser } = useAppStore();
  const [isLoading, setIsLoading] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<'profile' | 'goals' | 'security'>('profile');

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      dailyCalorieGoal: user?.dailyCalorieGoal || 2000,
      dailyProteinGoal: user?.dailyProteinGoal || 150,
      dailyCarbGoal: user?.dailyCarbGoal || 250,
      dailyFatGoal: user?.dailyFatGoal || 80,
    },
  });

  React.useEffect(() => {
    if (user) {
      reset({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        dailyCalorieGoal: user.dailyCalorieGoal || 2000,
        dailyProteinGoal: user.dailyProteinGoal || 150,
        dailyCarbGoal: user.dailyCarbGoal || 250,
        dailyFatGoal: user.dailyFatGoal || 80,
      });
    }
  }, [user, reset]);

  const onSubmit = async (data: ProfileForm) => {
    setIsLoading(true);
    try {
      // TODO: Implement API call to update profile
      if (user) {
        const updatedUser = { ...user, ...data };
        setUser(updatedUser);
        toast.success('Profile updated successfully!');
      }
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'goals', label: 'Goals', icon: Target },
    { id: 'security', label: 'Security', icon: Shield },
  ] as const;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Profile Settings</h1>
          <p className="text-gray-600 mt-1">Manage your account settings and nutrition goals</p>
        </div>
      </div>

      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === id
                ? 'bg-white text-gray-900 shadow'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Icon className="h-4 w-4 mr-2" />
            {label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        {activeTab === 'profile' && (
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  First Name
                </label>
                <Input
                  {...register('firstName')}
                  placeholder="Enter your first name"
                  error={errors.firstName?.message}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Last Name
                </label>
                <Input
                  {...register('lastName')}
                  placeholder="Enter your last name"
                  error={errors.lastName?.message}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <Input
                  {...register('email')}
                  type="email"
                  placeholder="Enter your email address"
                  error={errors.email?.message}
                />
              </div>
            </div>
          </Card>
        )}

        {activeTab === 'goals' && (
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Daily Nutrition Goals</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Daily Calorie Goal
                </label>
                <Input
                  {...register('dailyCalorieGoal', { valueAsNumber: true })}
                  type="number"
                  placeholder="2000"
                  min="1000"
                  max="5000"
                  error={errors.dailyCalorieGoal?.message}
                />
                <p className="text-sm text-gray-500 mt-1">Recommended: 1,800-2,500 calories</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Daily Protein Goal (g)
                </label>
                <Input
                  {...register('dailyProteinGoal', { valueAsNumber: true })}
                  type="number"
                  placeholder="150"
                  min="50"
                  max="300"
                  error={errors.dailyProteinGoal?.message}
                />
                <p className="text-sm text-gray-500 mt-1">Recommended: 100-200g</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Daily Carbs Goal (g)
                </label>
                <Input
                  {...register('dailyCarbGoal', { valueAsNumber: true })}
                  type="number"
                  placeholder="250"
                  min="50"
                  max="500"
                  error={errors.dailyCarbGoal?.message}
                />
                <p className="text-sm text-gray-500 mt-1">Recommended: 200-300g</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Daily Fat Goal (g)
                </label>
                <Input
                  {...register('dailyFatGoal', { valueAsNumber: true })}
                  type="number"
                  placeholder="80"
                  min="20"
                  max="200"
                  error={errors.dailyFatGoal?.message}
                />
                <p className="text-sm text-gray-500 mt-1">Recommended: 60-100g</p>
              </div>
            </div>

            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <h3 className="text-sm font-medium text-blue-900 mb-2">Macronutrient Distribution</h3>
              <div className="text-sm text-blue-700">
                Based on your goals: Protein {(((register('dailyProteinGoal').name ? 150 : user?.dailyProteinGoal || 150) * 4) / (register('dailyCalorieGoal').name ? 2000 : user?.dailyCalorieGoal || 2000) * 100).toFixed(0)}%, 
                Carbs {(((register('dailyCarbGoal').name ? 250 : user?.dailyCarbGoal || 250) * 4) / (register('dailyCalorieGoal').name ? 2000 : user?.dailyCalorieGoal || 2000) * 100).toFixed(0)}%, 
                Fat {(((register('dailyFatGoal').name ? 80 : user?.dailyFatGoal || 80) * 9) / (register('dailyCalorieGoal').name ? 2000 : user?.dailyCalorieGoal || 2000) * 100).toFixed(0)}%
              </div>
            </div>
          </Card>
        )}

        {activeTab === 'security' && (
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Security Settings</h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-md font-medium text-gray-900 mb-2">Change Password</h3>
                <div className="space-y-4">
                  <Input
                    type="password"
                    placeholder="Current password"
                  />
                  <Input
                    type="password"
                    placeholder="New password"
                  />
                  <Input
                    type="password"
                    placeholder="Confirm new password"
                  />
                  <Button type="button" variant="secondary">
                    Update Password
                  </Button>
                </div>
              </div>

              <div className="border-t pt-6">
                <h3 className="text-md font-medium text-gray-900 mb-2">Account Actions</h3>
                <div className="space-y-4">
                  <Button type="button" variant="secondary">
                    Download My Data
                  </Button>
                  <Button type="button" variant="danger">
                    Delete Account
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        )}

        {(activeTab === 'profile' || activeTab === 'goals') && (
          <div className="flex justify-end">
            <Button 
              type="submit" 
              disabled={isLoading}
              className="min-w-32"
            >
              {isLoading ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        )}
      </form>
    </div>
  );
}
