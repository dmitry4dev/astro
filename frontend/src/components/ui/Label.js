import React from 'react';
import './Label.css';

const Label = ({ 
  children, 
  className = '', 
  required = false,
  ...props 
}) => {
  const classes = [
    'label',
    className
  ].filter(Boolean).join(' ');

  return (
    <label className={classes} {...props}>
      {children}
      {required && <span className="label-required">*</span>}
    </label>
  );
};

export default Label;
