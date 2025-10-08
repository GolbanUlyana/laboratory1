import React from 'react';
import CourseItem from './CourseItem';

function CoursesList({ courses, onCourseUpdate, onCourseDelete }) {
  return (
    <div className="courses-list">
      <h2>Список курсів ({courses.length})</h2>
      {courses.length === 0 ? (
        <p>Курсів ще немає. Додайте перший курс!</p>
      ) : (
        courses.map(course => (
          <CourseItem 
            key={course.course_code}
            course={course}
            onCourseUpdate={onCourseUpdate}
            onCourseDelete={onCourseDelete}
          />
        ))
      )}
    </div>
  );
}

export default CoursesList;