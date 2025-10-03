import React from 'react';
import { MapPin, Clock, Route, Truck } from 'lucide-react';

const RouteSummary = ({ 
  fromLocation, 
  toLocation, 
  routeData, 
  className = "" 
}) => {
  if (!routeData || !fromLocation || !toLocation) {
    return null;
  }

  const formatDuration = (hours) => {
    if (hours < 1) {
      return `${Math.round(hours * 60)} mins`;
    }
    const wholeHours = Math.floor(hours);
    const minutes = Math.round((hours - wholeHours) * 60);
    return minutes > 0 ? `${wholeHours} hour${wholeHours > 1 ? 's' : ''} ${minutes} mins` : `${wholeHours} hour${wholeHours > 1 ? 's' : ''}`;
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Route Summary Card */}
      <div className="bg-gradient-to-r from-blue-50 to-green-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Route className="w-5 h-5 text-blue-600" />
            <h3 className="text-sm font-semibold text-gray-800">Route Summary</h3>
          </div>
          <div className="flex items-center gap-4 text-sm font-medium text-gray-700">
            <div className="flex items-center gap-1">
              <span className="text-blue-600">{routeData.distance_text || `${routeData.distance_km} km`}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4 text-green-600" />
              <span className="text-green-600">{routeData.duration_text || formatDuration(routeData.duration_hours)}</span>
            </div>
          </div>
        </div>

        {/* Origin and Destination */}
        <div className="space-y-2">
          <div className="flex items-start gap-3">
            <div className="w-3 h-3 bg-green-500 rounded-full mt-1.5 flex-shrink-0"></div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{fromLocation}</p>
              {routeData.from_coordinates && (
                <p className="text-xs text-gray-500">
                  {routeData.from_coordinates.lat.toFixed(6)}, {routeData.from_coordinates.lng.toFixed(6)}
                </p>
              )}
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <div className="w-3 h-3 bg-red-500 rounded-full mt-1.5 flex-shrink-0"></div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{toLocation}</p>
              {routeData.to_coordinates && (
                <p className="text-xs text-gray-500">
                  {routeData.to_coordinates.lat.toFixed(6)}, {routeData.to_coordinates.lng.toFixed(6)}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Route Details Card */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-3">
          <Truck className="w-5 h-5 text-green-600" />
          <h3 className="text-sm font-semibold text-gray-800">Route Details</h3>
          <span className="ml-auto text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
            {routeData.route_type === 'road' ? 'Road Route' : 'Straight Line'}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-lg font-semibold text-gray-900">{routeData.distance_km} km</div>
            <div className="text-xs text-gray-500">Distance</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold text-gray-900">{formatDuration(routeData.duration_hours)}</div>
            <div className="text-xs text-gray-500">Travel Time</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold text-gray-900 capitalize">{routeData.route_type || 'Driving'}</div>
            <div className="text-xs text-gray-500">Route Type</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RouteSummary;
