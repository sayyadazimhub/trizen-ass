import { 
  Star, Wrench, Home, Car, Scissors, Monitor, Heart, Zap, Brush, ShoppingBag, Briefcase
} from 'lucide-react';

export const getCategoryIcon = (name) => {
  if (!name) return Star;
  const lower = name.toLowerCase();
  if (lower.includes('plumb') || lower.includes('repair') || lower.includes('mechanic')) return Wrench;
  if (lower.includes('clean') || lower.includes('home') || lower.includes('house')) return Home;
  if (lower.includes('car') || lower.includes('auto') || lower.includes('vehicle')) return Car;
  if (lower.includes('salon') || lower.includes('hair') || lower.includes('beauty')) return Scissors;
  if (lower.includes('tech') || lower.includes('computer') || lower.includes('it')) return Monitor;
  if (lower.includes('health') || lower.includes('medical') || lower.includes('care')) return Heart;
  if (lower.includes('electric') || lower.includes('power')) return Zap;
  if (lower.includes('paint') || lower.includes('art')) return Brush;
  if (lower.includes('shop') || lower.includes('retail')) return ShoppingBag;
  if (lower.includes('business') || lower.includes('consult')) return Briefcase;
  return Star;
};
