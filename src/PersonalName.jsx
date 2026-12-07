import React, { forwardRef } from 'react';
import './personalOpening.css';

const PersonalName = forwardRef(function PersonalName({ name = '[Your name]', ...props }, ref) {
  const [givenName, ...familyName] = name.trim().split(/\s+/);
  return <h1 {...props} ref={ref} className="personal-name">
    <span className="title-base">{givenName}</span>
    {familyName.length > 0 && <em className="title-script">{' '}{familyName.join(' ')}</em>}
  </h1>;
});

export default PersonalName;
