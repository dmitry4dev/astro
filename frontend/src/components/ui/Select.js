import React, { forwardRef } from 'react';
import './Input.css';

const Select = forwardRef(({ 
  className = '', 
  error = false,
  children,
  ...props 
}, ref) => {
  const classes = [
    'input',
    error && 'input-error',
    className
  ].filter(Boolean).join(' ');

  return (
    <select
      className={classes}
      ref={ref}
      {...props}
    >
      {children}
    </select>
  );
});

Select.displayName = 'Select';

export default Select;
