import { motion } from "motion/react";
import React from "react";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
  onClick?: () => void;
}

export const GlassCard: React.FC<GlassCardProps> = ({ children, className = "", id, onClick }) => {
  return (
    <motion.div
      id={id}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      onClick={onClick}
      className={`glass-container p-6 ${className}`}
    >
      {children}
    </motion.div>
  );
};

interface ButtonProps {
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent) => void;
  className?: string;
  variant?: 'primary' | 'secondary' | 'ghost';
  id?: string;
  disabled?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ children, onClick, className = "", variant = 'primary', id, disabled }) => {
  const variants = {
    primary: "bg-punchy-coral text-white shadow-lg shadow-punchy-coral/20",
    secondary: "bg-white/10 text-white border border-white/20 hover:bg-white/20",
    ghost: "bg-transparent text-white hover:bg-white/5"
  };

  return (
    <motion.button
      id={id}
      whileHover={disabled ? {} : { 
        scale: 1.02, 
        y: -2,
        boxShadow: variant === 'primary' 
          ? "0 20px 25px -5px rgba(255, 107, 107, 0.4), 0 8px 10px -6px rgba(255, 107, 107, 0.4)" 
          : "0 10px 15px -3px rgba(255, 255, 255, 0.1), 0 4px 6px -4px rgba(255, 255, 255, 0.1)"
      }}
      whileTap={disabled ? {} : { scale: 0.98, y: 0 }}
      transition={{ type: "spring", stiffness: 400, damping: 10 }}
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      className={`btn-micro px-6 py-3 rounded-xl font-medium flex items-center justify-center gap-2 transition-colors ${variants[variant]} ${disabled ? 'opacity-50 cursor-not-allowed grayscale' : ''} ${className}`}
    >
      {children}
    </motion.button>
  );
};
