'use client';

import { useState, useEffect } from 'react';
import { Search, MapPin, Thermometer, Droplets, Wind, Eye, Sun, Cloud, CloudRain, Snowflake, Zap } from 'lucide-react';



// OpenWeatherMap API Configuration
// Replace 'YOUR_API_KEY_HERE' with your actual API key from https://openweathermap.org/api
const API_KEY = '7e40bfad447a8516fcfd6a4421ed9442';
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

// Helper function to map OpenWeatherMap weather conditions to our icon system
const getWeatherCondition = (weatherMain, weatherId) => {
  const main = weatherMain.toLowerCase();
  
  if (main.includes('clear')) return 'sunny';
  if (main.includes('cloud')) return 'clouds';
  if (main.includes('rain') || main.includes('drizzle')) return 'rain';
  if (main.includes('snow')) return 'snow';
  if (main.includes('thunderstorm')) return 'thunderstorm';
  
  // Fallback based on weather ID ranges
  if (weatherId >= 200 && weatherId < 300) return 'thunderstorm';
  if (weatherId >= 300 && weatherId < 600) return 'rain';
  if (weatherId >= 600 && weatherId < 700) return 'snow';
  if (weatherId >= 801 && weatherId <= 804) return 'clouds';
  if (weatherId === 800) return 'sunny';
  
  return 'sunny';
};

// Helper function to process forecast data
const processForecastData = (forecastData) => {
  const dailyForecasts = {};
  const today = new Date().toDateString();
  
  // Group forecasts by date
  forecastData.list.forEach((item) => {
    const date = new Date(item.dt * 1000);
    const dateString = date.toDateString();
    
    if (!dailyForecasts[dateString]) {
      dailyForecasts[dateString] = {
        date: date,
        temps: [],
        conditions: [],
        weatherIds: []
      };
    }
    
    dailyForecasts[dateString].temps.push(item.main.temp);
    dailyForecasts[dateString].conditions.push(item.weather[0].main);
    dailyForecasts[dateString].weatherIds.push(item.weather[0].id);
  });
  
  // Convert to array and get next 5 days
  const forecastArray = Object.entries(dailyForecasts)
    .map(([dateString, data]) => {
      const temps = data.temps;
      const high = Math.round(Math.max(...temps));
      const low = Math.round(Math.min(...temps));
      
      // Get most common condition
      const conditionCounts = {};
      data.conditions.forEach(condition => {
        conditionCounts[condition] = (conditionCounts[condition] || 0) + 1;
      });
      
      const mostCommonCondition = Object.entries(conditionCounts)
        .sort(([,a], [,b]) => b - a)[0][0];
      
      const weatherCondition = getWeatherCondition(mostCommonCondition, data.weatherIds[0]);
      
      // Format day name
      let dayName;
      if (dateString === today) {
        dayName = 'Today';
      } else {
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        dayName = dayNames[data.date.getDay()];
      }
      
      return {
        day: dayName,
        high,
        low,
        condition: weatherCondition,
        icon: getWeatherIcon(weatherCondition)
      };
    })
    .slice(0, 5); // Get only next 5 days
  
  return forecastArray;
};

// Helper function to get emoji icons
const getWeatherIcon = (condition) => {
  switch (condition) {
    case 'sunny': return '☀️';
    case 'clouds': return '☁️';
    case 'rain': return '🌧️';
    case 'snow': return '❄️';
    case 'thunderstorm': return '⛈️';
    default: return '☀️';
  }
};

const WeatherIcon = ({ condition, size = "w-16 h-16" }) => {
  const iconClass = `${size} transition-transform duration-300 hover:scale-110`;
  
  switch (condition) {
    case 'sunny':
      return <Sun className={`${iconClass} text-yellow-400 animate-spin-slow`} />;
    case 'clouds':
      return <Cloud className={`${iconClass} text-gray-400 animate-float`} />;
    case 'rain':
      return <CloudRain className={`${iconClass} text-blue-400 animate-bounce-slow`} />;
    case 'snow':
      return <Snowflake className={`${iconClass} text-blue-200 animate-spin-slow`} />;
    case 'thunderstorm':
      return <Zap className={`${iconClass} text-purple-400 animate-pulse`} />;
    default:
      return <Sun className={`${iconClass} text-yellow-400`} />;
  }
};

const LoadingSpinner = () => (
  <div className="flex items-center justify-center p-8">
    <div className="relative">
      <div className="w-12 h-12 rounded-full border-4 border-blue-200 border-t-blue-500 animate-spin"></div>
      <div className="absolute inset-0 w-12 h-12 rounded-full border-4 border-transparent border-r-blue-300 animate-spin-reverse"></div>
    </div>
  </div>
);

const AnimatedBackground = ({ condition }) => {
  const getBackgroundElements = () => {
    switch (condition) {
      case 'sunny':
        return (
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-10 left-10 w-4 h-4 bg-yellow-300 rounded-full opacity-60 animate-float"></div>
            <div className="absolute top-32 right-20 w-2 h-2 bg-yellow-200 rounded-full opacity-40 animate-float-delayed"></div>
            <div className="absolute bottom-20 left-1/4 w-3 h-3 bg-yellow-300 rounded-full opacity-50 animate-float"></div>
          </div>
        );
      case 'rain':
        return (
          <div className="absolute inset-0 overflow-hidden">
            {[...Array(20)].map((_, i) => (
              <div
                key={i}
                className="absolute w-0.5 h-6 bg-blue-300 opacity-60 animate-rain"
                style={{
                  left: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 2}s`,
                  animationDuration: `${1 + Math.random()}s`
                }}
              ></div>
            ))}
          </div>
        );
      case 'clouds':
        return (
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-16 left-20 w-16 h-8 bg-gray-200 rounded-full opacity-30 animate-float-slow"></div>
            <div className="absolute top-32 right-32 w-12 h-6 bg-gray-300 rounded-full opacity-25 animate-float-delayed"></div>
            <div className="absolute bottom-40 left-1/3 w-20 h-10 bg-gray-200 rounded-full opacity-20 animate-float-slow"></div>
          </div>
        );
      default:
        return null;
    }
  };

  return getBackgroundElements();
};

export default function WeatherApp() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showForecast, setShowForecast] = useState(false);

  // Real API call function
  const fetchWeather = async (cityName) => {
    setLoading(true);
    setError('');
    
    try {
      // Check if API key is configured
      if (API_KEY === 'YOUR_API_KEY_HERE' || !API_KEY) {
        throw new Error('API key not configured. Please add your OpenWeatherMap API key.');
      }
      
      // Fetch current weather
      const currentResponse = await fetch(
        `${BASE_URL}/weather?q=${encodeURIComponent(cityName)}&appid=${API_KEY}&units=metric`
      );
      
      if (!currentResponse.ok) {
        if (currentResponse.status === 404) {
          throw new Error(`City "${cityName}" not found. Please check the spelling and try again.`);
        } else if (currentResponse.status === 401) {
          throw new Error('Invalid API key. Please check your OpenWeatherMap API key.');
        } else {
          throw new Error('Failed to fetch weather data. Please try again later.');
        }
      }
      
      const currentData = await currentResponse.json();
      
      // Fetch 5-day forecast
      const forecastResponse = await fetch(
        `${BASE_URL}/forecast?q=${encodeURIComponent(cityName)}&appid=${API_KEY}&units=metric`
      );
      
      if (!forecastResponse.ok) {
        throw new Error('Failed to fetch forecast data.');
      }
      
      const forecastData = await forecastResponse.json();
      
      // Process the API data
      const processedWeather = {
        current: {
          city: currentData.name,
          country: currentData.sys.country,
          temperature: Math.round(currentData.main.temp),
          feelsLike: Math.round(currentData.main.feels_like),
          description: currentData.weather[0].description.charAt(0).toUpperCase() + 
                      currentData.weather[0].description.slice(1),
          humidity: currentData.main.humidity,
          windSpeed: Math.round(currentData.wind.speed * 3.6), // Convert m/s to km/h
          condition: getWeatherCondition(currentData.weather[0].main, currentData.weather[0].id)
        },
        forecast: processForecastData(forecastData)
      };
      
      setWeather(processedWeather);
      setShowForecast(true);
      
    } catch (error) {
      setError(error.message);
      setWeather(null);
      setShowForecast(false);
    }
    
    setLoading(false);
  };

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    if (city.trim()) {
      fetchWeather(city.trim());
    }
  };

  const getBackgroundGradient = (condition) => {
    switch (condition) {
      case 'sunny':
        return 'from-yellow-400 via-orange-400 to-red-400';
      case 'rain':
        return 'from-gray-600 via-gray-700 to-blue-800';
      case 'clouds':
        return 'from-gray-400 via-gray-500 to-gray-600';
      case 'snow':
        return 'from-blue-200 via-white to-gray-300';
      default:
        return 'from-blue-400 via-purple-500 to-indigo-600';
    }
  };

  // Load default weather on mount (only if API key is configured)
  useEffect(() => {
    if (API_KEY && API_KEY !== 'YOUR_API_KEY_HERE') {
      fetchWeather('New York');
    }
  }, []);

  return (
    <div className={`min-h-screen bg-gradient-to-br transition-all duration-1000 ${
      weather ? getBackgroundGradient(weather.current.condition) : 'from-blue-400 via-purple-500 to-indigo-600'
    }`}>
      <AnimatedBackground condition={weather?.current.condition} />
      
      <div className="relative z-10 container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-5xl font-bold text-white mb-4 drop-shadow-lg animate-fade-in">
              Weather App
            </h1>
            <p className="text-white/80 text-lg">Get real-time weather updates for any city</p>
          </div>

          {/* Search */}
          <div className="mb-8">
            <div className="relative max-w-md mx-auto">
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch(e)}
                placeholder="Enter city name..."
                className="w-full px-6 py-4 pr-14 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50 transition-all duration-300"
              />
              <button
                onClick={handleSearch}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors duration-200"
              >
                <Search className="w-6 h-6 text-white" />
              </button>
            </div>
          </div>

          {/* Loading */}
          {loading && (
            <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-8 mb-8 border border-white/20">
              <LoadingSpinner />
              <p className="text-center text-white mt-4">Fetching weather data...</p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="bg-red-500/20 backdrop-blur-sm rounded-3xl p-6 mb-8 border border-red-300/30 animate-shake">
              <p className="text-white text-center font-medium">{error}</p>
            </div>
          )}

          {/* Current Weather */}
          {weather && !loading && (
            <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-8 mb-8 border border-white/20 animate-slide-up">
              <div className="text-center mb-6">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <MapPin className="w-5 h-5 text-white/80" />
                  <h2 className="text-2xl font-bold text-white">
                    {weather.current.city}, {weather.current.country}
                  </h2>
                </div>
                <p className="text-white/80 text-lg">{weather.current.description}</p>
              </div>

              <div className="flex items-center justify-center mb-8">
                <WeatherIcon condition={weather.current.condition} size="w-24 h-24" />
                <div className="ml-8 text-center">
                  <div className="text-6xl font-bold text-white mb-2">
                    {weather.current.temperature}°C
                  </div>
                  <div className="text-white/80">
                    Feels like {weather.current.feelsLike}°C
                  </div>
                </div>
              </div>

              {/* Weather Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white/10 rounded-2xl p-4 text-center hover:bg-white/20 transition-colors duration-200">
                  <Thermometer className="w-8 h-8 text-white/80 mx-auto mb-2" />
                  <div className="text-white font-semibold">Feels Like</div>
                  <div className="text-white/80">{weather.current.feelsLike}°C</div>
                </div>
                
                <div className="bg-white/10 rounded-2xl p-4 text-center hover:bg-white/20 transition-colors duration-200">
                  <Droplets className="w-8 h-8 text-white/80 mx-auto mb-2" />
                  <div className="text-white font-semibold">Humidity</div>
                  <div className="text-white/80">{weather.current.humidity}%</div>
                </div>
                
                <div className="bg-white/10 rounded-2xl p-4 text-center hover:bg-white/20 transition-colors duration-200">
                  <Wind className="w-8 h-8 text-white/80 mx-auto mb-2" />
                  <div className="text-white font-semibold">Wind Speed</div>
                  <div className="text-white/80">{weather.current.windSpeed} km/h</div>
                </div>
              </div>
            </div>
          )}

          {/* 5-Day Forecast */}
          {showForecast && weather && !loading && (
            <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-8 border border-white/20 animate-slide-up-delayed">
              <h3 className="text-2xl font-bold text-white mb-6 text-center">5-Day Forecast</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {weather.forecast.map((day, index) => (
                  <div 
                    key={index}
                    className="bg-white/10 rounded-2xl p-4 text-center hover:bg-white/20 transition-all duration-200 hover:transform hover:scale-105"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div className="text-white font-semibold mb-2">{day.day}</div>
                    <div className="text-4xl mb-2">{day.icon}</div>
                    <div className="text-white text-sm mb-1">
                      <span className="font-semibold">{day.high}°</span>
                      <span className="text-white/60 ml-1">{day.low}°</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Custom Styles */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-10px) rotate(5deg); }
        }
        
        @keyframes float-delayed {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-15px) rotate(-3deg); }
        }
        
        @keyframes float-slow {
          0%, 100% { transform: translateX(0px); }
          50% { transform: translateX(20px); }
        }
        
        @keyframes rain {
          0% { transform: translateY(-100vh) rotate(10deg); }
          100% { transform: translateY(100vh) rotate(10deg); }
        }
        
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        
        @keyframes spin-reverse {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
        
        @keyframes slide-up {
          from { transform: translateY(50px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        
        @keyframes slide-up-delayed {
          from { transform: translateY(50px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        
        .animate-float { animation: float 3s ease-in-out infinite; }
        .animate-float-delayed { animation: float-delayed 4s ease-in-out infinite; }
        .animate-float-slow { animation: float-slow 8s ease-in-out infinite; }
        .animate-rain { animation: rain linear infinite; }
        .animate-spin-slow { animation: spin-slow 8s linear infinite; }
        .animate-bounce-slow { animation: bounce-slow 2s ease-in-out infinite; }
        .animate-spin-reverse { animation: spin-reverse 1.5s linear infinite; }
        .animate-slide-up { animation: slide-up 0.6s ease-out forwards; }
        .animate-slide-up-delayed { animation: slide-up-delayed 0.8s ease-out forwards; }
        .animate-fade-in { animation: fade-in 1s ease-out forwards; }
        .animate-shake { animation: shake 0.6s ease-in-out; }
      `}</style>
    </div>
  );
}