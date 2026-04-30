import React, { useState } from 'react';
import { trpc } from '../../lib/trpc';
import { toast } from 'sonner';

export function Home({ user }: any) {
  const { data: meals } = trpc.getMeals.useQuery();
  const bookMutation = trpc.bookMeal.useMutation({
    onSuccess: () => {
      toast.success("Meal preference saved!");
      setSelectedMeal(null);
    }
  });

  const [selectedMeal, setSelectedMeal] = useState<any>(null);
  const [response, setResponse] = useState<string | null>(null);
  const [hunger, setHunger] = useState<string | null>(null);

  const handleBooking = () => {
    if (!response || (response === 'Yes' && !hunger)) return;
    
    bookMutation.mutate({
      userId: user.id,
      mealId: selectedMeal.id,
      attendance: response as any,
      hungerLevel: hunger as any,
      date: new Date().toISOString().split('T')[0],
    });
  };

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-8 space-y-6">
        <section className="bg-[#FEF9E7] border border-[#F2D0A4] rounded-[32px] p-8 shadow-sm relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-6">
              <span className="px-3 py-1 bg-white border border-[#F2D0A4] rounded-full text-xs font-bold text-[#8C7B65] uppercase">Upcoming Meal</span>
              <span className="text-[#8C7B65] font-medium">Lunch • 12:30 PM</span>
            </div>
            <h3 className="text-3xl font-bold mb-2">Ready for Lunch? 🥗</h3>
            <p className="text-[#8C7B65] mb-8 max-w-sm">Dal Tadka, Steamed Rice, and seasonal veggies are today's highlight.</p>
            
            <div className="space-y-6">
              <div>
                <p className="text-sm font-semibold mb-3 text-[#3D4439]">Will you be attending?</p>
                <div className="flex gap-3">
                  {['Yes', 'Maybe', 'No'].map(opt => (
                    <button 
                      key={opt}
                      onClick={() => { setResponse(opt); setSelectedMeal(meals?.[1]); }}
                      className={`flex-1 py-3 bg-white border-2 rounded-2xl font-bold transition-all ${response === opt ? 'border-[#7A8B74] text-[#7A8B74]' : 'border-[#E2E6D8] text-[#A6937C]'}`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {response === 'Yes' && (
                <div>
                  <p className="text-sm font-semibold mb-3 text-[#3D4439]">Hunger Level</p>
                  <div className="flex gap-2">
                    {['Very Hungry', 'As Usual', 'Not So Hungry'].map(h => (
                      <button 
                        key={h}
                        onClick={() => setHunger(h)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${hunger === h ? 'bg-[#F2D0A4] text-[#8C7B65]' : 'bg-white border border-[#F2D0A4] text-[#8C7B65]'}`}
                      >
                        {h}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {response && (
                <button 
                  onClick={handleBooking}
                  className="w-full mt-4 py-4 bg-[#7A8B74] text-white rounded-2xl font-bold hover:bg-[#5A6954] transition-colors"
                >
                  Confirm Preference
                </button>
              )}
            </div>
          </div>
          <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-[#F2D0A4] opacity-20 rounded-full"></div>
        </section>

        <section className="bg-white border border-[#E2E6D8] rounded-[32px] p-6">
          <h4 className="font-bold mb-4">Meal Schedule</h4>
          <div className="grid grid-cols-2 gap-4">
            {meals?.map((meal: any) => (
              <div key={meal.id} className="p-4 bg-[#F7F8F3] rounded-2xl border border-transparent hover:border-[#7A8B74] transition-all cursor-default">
                <div className="flex justify-between items-center mb-1">
                  <p className="text-sm font-bold">{meal.name}</p>
                  <span className="text-[10px] text-[#A6937C]">{meal.startTime}</span>
                </div>
                <p className="text-xs text-[#7D8574]">{meal.dish}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="col-span-4 space-y-6">
        <div className="bg-white border border-[#E2E6D8] rounded-[32px] p-6">
          <h4 className="font-bold mb-4 italic text-[#7A8B74]">"One third of all food produced globally is wasted. Let's make a difference together."</h4>
        </div>
        <div className="bg-[#F0F2EA] border border-[#E2E6D8] rounded-[32px] p-6 text-center">
            <p className="text-4xl">🌟</p>
            <h5 className="font-bold mt-2">Level: Eco Star</h5>
            <p className="text-xs text-[#5A6954] mt-1">Keep it up to reach 'Guardian' tier!</p>
        </div>
      </div>
    </div>
  );
}
