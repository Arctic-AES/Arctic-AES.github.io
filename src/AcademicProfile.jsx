import React from 'react';
import './academicProfile.css';

export default function AcademicProfile({ institution, degree, standing, gpa, citizenship }) {
  return <div className="academic-profile">
    <p className="academic-institution">{institution}</p>
    {(degree || standing) && <p className="academic-program">{degree}{degree && standing && <span aria-hidden="true"> · </span>}{standing}</p>}
    {(gpa || citizenship) && <div className="academic-facts">{gpa && <span>GPA <strong>{gpa}</strong></span>}{citizenship && <span>{citizenship}</span>}</div>}
  </div>;
}
