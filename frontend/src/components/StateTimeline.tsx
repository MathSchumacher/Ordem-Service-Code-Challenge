import React from 'react';
import { motion } from 'framer-motion';
import { FiCheck, FiClock } from 'react-icons/fi';
import { OrderState } from '../types';
import './StateTimeline.css';

interface StateTimelineProps {
  currentState: OrderState;
  history?: Array<{
    previousState: OrderState;
    newState: OrderState;
    changedAt: string;
    changedBy?: { name?: string; email: string };
  }>;
}

const states: OrderState[] = ['CREATED', 'ANALYSIS', 'COMPLETED'];

const stateLabels: Record<OrderState, string> = {
  CREATED: 'Created',
  ANALYSIS: 'Analysis',
  COMPLETED: 'Completed'
};

const StateTimeline: React.FC<StateTimelineProps> = ({ currentState, history = [] }) => {
  const currentIndex = states.indexOf(currentState);

  const getStateInfo = (state: OrderState) => {
    const historyItem = history.find(h => h.newState === state);
    return historyItem;
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="state-timeline">
      {states.map((state, index) => {
        const isCompleted = index < currentIndex;
        const isCurrent = index === currentIndex;
        const isPending = index > currentIndex;
        const info = getStateInfo(state);

        return (
          <div key={state} className="timeline-step">
            <motion.div
              className={`step-marker ${isCompleted ? 'completed' : ''} ${isCurrent ? 'current' : ''} ${isPending ? 'pending' : ''}`}
              initial={{ scale: 0.8 }}
              animate={{ scale: isCurrent ? 1.1 : 1 }}
              transition={{ duration: 0.3 }}
            >
              {isCompleted ? (
                <FiCheck size={16} />
              ) : isCurrent ? (
                <motion.div
                  className="pulse-dot"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                />
              ) : (
                <FiClock size={14} />
              )}
            </motion.div>

            <div className="step-content">
              <span className={`step-label ${isCurrent ? 'current' : ''}`}>
                {stateLabels[state]}
              </span>
              {info && (
                <span className="step-date">{formatDate(info.changedAt)}</span>
              )}
            </div>

            {index < states.length - 1 && (
              <div className={`step-connector ${isCompleted ? 'completed' : ''}`} />
            )}
          </div>
        );
      })}
    </div>
  );
};

export default StateTimeline;
