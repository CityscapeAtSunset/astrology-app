import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { Line } from 'react-chartjs-2';
import { isMobile, useResponsive } from '@/utils/responsiveUtils';
import { triggerHapticFeedback } from '@/utils/androidUtils';
import './ChartWheel.css';

// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

interface ChartWheelMobileProps {
  data: any;
  options?: any;
  className?: string;
  onInteraction?: (type: 'tap' | 'swipe' | 'pinch', data?: any) => void;
}

const ChartWheelMobile: React.FC<ChartWheelMobileProps> = ({
  data,
  options = {},
  className = '',
  onInteraction
}) => {
  const chartRef = useRef<ChartJS<'line'>>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { isMobile: mobile, windowSize } = useResponsive();
  const [isInteracting, setIsInteracting] = useState(false);
  const [touchStart, setTouchStart] = useState({ x: 0, y: 0 });
  const [lastTouch, setLastTouch] = useState({ x: 0, y: 0 });
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  // Optimize chart options for mobile
  const mobileOptimizedOptions = useCallback(() => {
    const baseOptions = {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: mobile ? 300 : 600, // Faster animations on mobile
        easing: 'easeOutQuart'
      },
      interaction: {
        mode: 'nearest' as const,
        axis: 'x' as const,
        intersect: false
      },
      plugins: {
        legend: {
          display: mobile ? false : true, // Hide legend on small screens
          position: 'top' as const,
          labels: {
            boxWidth: mobile ? 10 : 15,
            padding: mobile ? 10 : 20,
            font: {
              size: mobile ? 10 : 12
            }
          }
        },
        tooltip: {
          enabled: true,
          backgroundColor: 'rgba(26, 26, 46, 0.9)',
          titleColor: '#F5F3F0',
          bodyColor: '#F5F3F0',
          borderColor: '#6C5CE7',
          borderWidth: 1,
          cornerRadius: 8,
          padding: mobile ? 8 : 12,
          displayColors: false,
          callbacks: {
            label: function(context: any) {
              // Customize tooltip for mobile
              return context.dataset.label + ': ' + context.parsed.y;
            }
          }
        }
      },
      scales: {
        x: {
          display: mobile ? false : true, // Hide x-axis on mobile
          grid: {
            display: false
          }
        },
        y: {
          display: mobile ? false : true, // Hide y-axis on mobile
          grid: {
            color: 'rgba(108, 92, 231, 0.1)',
            drawBorder: false
          }
        }
      },
      elements: {
        point: {
          radius: mobile ? 2 : 4, // Smaller points on mobile
          hoverRadius: mobile ? 4 : 6,
          borderWidth: mobile ? 1 : 2
        },
        line: {
          borderWidth: mobile ? 1.5 : 2,
          tension: 0.4
        }
      },
      ...options
    };

    // Add touch interaction support
    if (mobile) {
      baseOptions.onHover = (event: any, activeElements: any[]) => {
        if (activeElements.length > 0 && !isInteracting) {
          triggerHapticFeedback();
        }
      };
    }

    return baseOptions;
  }, [mobile, isInteracting, options]);

  // Handle touch start
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (!mobile) return;
    
    const touch = e.touches[0];
    setTouchStart({ x: touch.clientX, y: touch.clientY });
    setLastTouch({ x: touch.clientX, y: touch.clientY });
    setIsInteracting(true);
    
    triggerHapticFeedback();
    onInteraction?.('tap', { x: touch.clientX, y: touch.clientY });
  }, [mobile, onInteraction]);

  // Handle touch move
  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!mobile || !isInteracting) return;
    
    const touch = e.touches[0];
    const deltaX = touch.clientX - lastTouch.x;
    const deltaY = touch.clientY - lastTouch.y;
    
    // Handle panning
    if (e.touches.length === 1) {
      setOffset(prev => ({
        x: prev.x + deltaX,
        y: prev.y + deltaY
      }));
    }
    
    setLastTouch({ x: touch.clientX, y: touch.clientY });
  }, [mobile, isInteracting, lastTouch]);

  // Handle touch end
  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    if (!mobile) return;
    
    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - touchStart.x;
    const deltaY = touch.clientY - touchStart.y;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    
    // Determine interaction type
    if (distance > 50) {
      // Swipe gesture
      const angle = Math.atan2(deltaY, deltaX) * 180 / Math.PI;
      let direction = '';
      
      if (angle > -45 && angle <= 45) direction = 'right';
      else if (angle > 45 && angle <= 135) direction = 'down';
      else if (angle > 135 || angle <= -135) direction = 'left';
      else direction = 'up';
      
      onInteraction?.('swipe', { direction, distance });
    }
    
    setIsInteracting(false);
  }, [mobile, touchStart, onInteraction]);

  // Handle wheel (pinch) for zoom
  const handleWheel = useCallback((e: React.WheelEvent) => {
    if (!mobile) return;
    
    e.preventDefault();
    
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setScale(prev => Math.min(Math.max(prev * delta, 0.5), 3));
    
    onInteraction?.('pinch', { scale: scale * delta });
  }, [mobile, scale, onInteraction]);

  // Optimize chart data for mobile
  const optimizedData = useCallback(() => {
    if (!mobile || !data) return data;
    
    // Reduce data points for better performance on mobile
    const maxDataPoints = Math.floor(windowSize.width / 10); // Adjust based on screen width
    
    if (data.datasets && Array.isArray(data.datasets)) {
      const optimizedDatasets = data.datasets.map((dataset: any) => {
        if (dataset.data && Array.isArray(dataset.data) && dataset.data.length > maxDataPoints) {
          // Sample data points
          const step = Math.ceil(dataset.data.length / maxDataPoints);
          const sampledData = dataset.data.filter((_: any, index: number) => index % step === 0);
          
          return {
            ...dataset,
            data: sampledData
          };
        }
        return dataset;
      });
      
      return {
        ...data,
        datasets: optimizedDatasets
      };
    }
    
    return data;
  }, [mobile, data, windowSize]);

  // Performance optimization: reduce update frequency on mobile
  const updateChart = useCallback(() => {
    if (chartRef.current) {
      chartRef.current.update('none'); // Update without animation for better performance
    }
  }, []);

  // Debounced update for mobile
  useEffect(() => {
    if (!mobile) return;
    
    const timeoutId = setTimeout(updateChart, 16); // ~60fps
    return () => clearTimeout(timeoutId);
  }, [scale, offset, mobile, updateChart]);

  // Set up resize observer for responsive chart
  useEffect(() => {
    if (!containerRef.current || !mobile) return;
    
    const resizeObserver = new ResizeObserver(() => {
      updateChart();
    });
    
    resizeObserver.observe(containerRef.current);
    
    return () => {
      resizeObserver.disconnect();
    };
  }, [mobile, updateChart]);

  // Clean up resources on unmount
  useEffect(() => {
    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`chart-wheel-mobile ${className}`}
      style={{
        transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
        transition: isInteracting ? 'none' : 'transform 0.3s ease',
        touchAction: 'none',
        width: '100%',
        height: mobile ? '300px' : '400px'
      }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onWheel={handleWheel}
    >
      <Line
        ref={chartRef}
        data={optimizedData()}
        options={mobileOptimizedOptions()}
      />
    </div>
  );
};

export default ChartWheelMobile;