/**
 * Map Projection Validation Component
 * 
 * Displays validation results for the geographic zone-based coordinate correction system.
 * Shows accuracy measurements against reference points and correction performance.
 */

import React, { useMemo } from 'react';
import { validateCorrections, GEOGRAPHIC_ZONES } from '../utils/mapProjectionCorrections';

interface MapProjectionValidatorProps {
  showValidation?: boolean;
  className?: string;
}

export default function MapProjectionValidator({
  showValidation = false,
  className = ""
}: MapProjectionValidatorProps) {
  
  // Run validation against all reference points
  const validationResults = useMemo(() => {
    return validateCorrections();
  }, []);
  
  // Calculate overall accuracy statistics
  const accuracyStats = useMemo(() => {
    const errors = validationResults.map(result => result.error.distance);
    const averageError = errors.reduce((sum, error) => sum + error, 0) / errors.length;
    const maxError = Math.max(...errors);
    const minError = Math.min(...errors);
    const within10px = errors.filter(error => error <= 10).length;
    const within5px = errors.filter(error => error <= 5).length;
    
    return {
      averageError,
      maxError,
      minError,
      within10px,
      within5px,
      totalPoints: errors.length,
      accuracyPercentage: (within10px / errors.length) * 100
    };
  }, [validationResults]);
  
  if (!showValidation) {
    return null;
  }
  
  return (
    <div className={`bg-background-primary-default border border-separator-border rounded-lg p-4 ${className}`}>
      <h3 className="text-lg font-semibold mb-4 text-text-primary">
        Map Projection Correction Validation
      </h3>
      
      {/* Overall Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-accent-50 p-3 rounded-lg">
          <div className="text-sm text-accent-600 font-medium">Average Error</div>
          <div className="text-xl font-bold text-accent-800">
            {accuracyStats.averageError.toFixed(1)}px
          </div>
        </div>
        
        <div className="bg-[var(--color-brand-green)] p-3 rounded-lg">
          <div className="text-sm text-state-success-text font-medium">Accuracy</div>
          <div className="text-xl font-bold text-state-success-text">
            {accuracyStats.accuracyPercentage.toFixed(1)}%
          </div>
          <div className="text-xs text-state-success-text">within 10px</div>
        </div>
        
        <div className="bg-[var(--color-brand-yellow)] p-3 rounded-lg">
          <div className="text-sm text-text-primary font-medium">Max Error</div>
          <div className="text-xl font-bold text-text-primary">
            {accuracyStats.maxError.toFixed(1)}px
          </div>
        </div>
        
        <div className="bg-[var(--color-brand-lavender)] p-3 rounded-lg">
          <div className="text-sm text-text-primary font-medium">Precision</div>
          <div className="text-xl font-bold text-text-primary">
            {accuracyStats.within5px}/{accuracyStats.totalPoints}
          </div>
          <div className="text-xs text-text-primary">within 5px</div>
        </div>
      </div>
      
      {/* Zone Performance */}
      <div className="mb-6">
        <h4 className="text-md font-semibold mb-3 text-text-secondary">Zone Performance</h4>
        <div className="grid gap-3">
          {GEOGRAPHIC_ZONES.map(zone => {
            const zoneResults = validationResults.filter(result => result.zone === zone.id);
            if (zoneResults.length === 0) return null;
            
            const zoneAvgError = zoneResults.reduce((sum, result) => sum + result.error.distance, 0) / zoneResults.length;
            const zoneAccuracy = (zoneResults.filter(result => result.error.distance <= 10).length / zoneResults.length) * 100;
            
            return (
              <div key={zone.id} className="flex items-center justify-between bg-background-secondary-default p-3 rounded-lg">
                <div>
                  <div className="font-medium text-text-primary">{zone.name}</div>
                  <div className="text-sm text-text-secondary">
                    {zoneResults.length} reference point{zoneResults.length !== 1 ? 's' : ''}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-text-primary">{zoneAvgError.toFixed(1)}px</div>
                  <div className="text-sm text-text-secondary">{zoneAccuracy.toFixed(0)}% accurate</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      
      {/* Detailed Results Table */}
      <div>
        <h4 className="text-md font-semibold mb-3 text-text-secondary">Detailed Validation Results</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-separator-border">
                <th className="text-left p-2 font-medium text-text-secondary">Reference Point</th>
                <th className="text-left p-2 font-medium text-text-secondary">Zone</th>
                <th className="text-right p-2 font-medium text-text-secondary">Error (px)</th>
                <th className="text-right p-2 font-medium text-text-secondary">X Error</th>
                <th className="text-right p-2 font-medium text-text-secondary">Y Error</th>
                <th className="text-center p-2 font-medium text-text-secondary">Status</th>
              </tr>
            </thead>
            <tbody>
              {validationResults.map((result, index) => {
                const isAccurate = result.error.distance <= 10;
                const isPrecise = result.error.distance <= 5;
                
                return (
                  <tr key={index} className="border-b border-separator-border hover:bg-background-secondary-hover">
                    <td className="p-2 font-medium text-text-primary">{result.referencePoint}</td>
                    <td className="p-2 text-text-secondary capitalize">{result.zone.replace('_', ' ')}</td>
                    <td className="p-2 text-right font-mono">
                      <span className={`${isPrecise ? 'text-state-success-text' : isAccurate ? 'text-text-primary' : 'text-text-error-primary'}`}>
                        {result.error.distance.toFixed(1)}
                      </span>
                    </td>
                    <td className="p-2 text-right font-mono text-text-secondary">
                      {result.error.x > 0 ? '+' : ''}{result.error.x.toFixed(1)}
                    </td>
                    <td className="p-2 text-right font-mono text-text-secondary">
                      {result.error.y > 0 ? '+' : ''}{result.error.y.toFixed(1)}
                    </td>
                    <td className="p-2 text-center">
                      {isPrecise ? (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-[var(--color-brand-green)] text-state-success-text">
                          Precise
                        </span>
                      ) : isAccurate ? (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-[var(--color-brand-yellow)] text-text-primary">
                          Accurate
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-background-tertiary-error text-text-error-primary">
                          Needs Fix
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Improvement Suggestions */}
      <div className="mt-6 p-4 bg-accent-50 rounded-lg">
        <h4 className="text-md font-semibold mb-2 text-accent-800">System Status</h4>
        <div className="text-sm text-accent-700">
          {accuracyStats.accuracyPercentage >= 90 ? (
            <div className="flex items-center">
              <span className="text-state-success-text mr-2">✓</span>
              Excellent accuracy achieved! The coordinate correction system is performing well.
            </div>
          ) : accuracyStats.accuracyPercentage >= 70 ? (
            <div className="flex items-center">
              <span className="text-text-primary mr-2">⚠</span>
              Good accuracy. Consider fine-tuning corrections for outlier points.
            </div>
          ) : (
            <div className="flex items-center">
              <span className="text-text-error-primary mr-2">⚠</span>
              Accuracy needs improvement. Review zone boundaries and correction factors.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export { MapProjectionValidator };