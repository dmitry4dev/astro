import React, { forwardRef } from 'react';
import './Input.css';

const Input = forwardRef(({ 
  className = '', 
  type = 'text', 
  error = false,
  ...props 
}, ref) => {
  const classes = [
    'input',
    error && 'input-error',
    className
  ].filter(Boolean).join(' ');

  return (
    <input
      type={type}
      className={classes}
      ref={ref}
      {...props}
    />
  );
});

Input.displayName = 'Input';

export default Input;
