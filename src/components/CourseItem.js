import React, { useState } from 'react';

function CourseItem({ course, onCourseUpdate, onCourseDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState(course);

  const handleSave = () => {
    onCourseUpdate(editData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditData(course);
    setIsEditing(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  if (isEditing) {
    return (
      <div className="course-item editing">
        <input
          name="course_name"
          value={editData.course_name}
          onChange={handleChange}
        />
        <input
          name="language"
          value={editData.language}
          onChange={handleChange}
        />
        <input
          name="level"
          value={editData.level}
          onChange={handleChange}
        />
        <input
          name="duration"
          value={editData.duration}
          onChange={handleChange}
        />
        <input
          name="price"
          value={editData.price}
          onChange={handleChange}
        />
        <div className="actions">
          <button onClick={handleSave}>Зберегти</button>
          <button onClick={handleCancel}>Скасувати</button>
        </div>
      </div>
    );
  }

  return (
    <div className="course-item">
      <h3>{course.course_name}</h3>
      <p><strong>Мова:</strong> {course.language}</p>
      <p><strong>Рівень:</strong> {course.level}</p>
      <p><strong>Тривалість:</strong> {course.duration}</p>
      <p><strong>Ціна:</strong> {course.price} грн</p>
      <div className="actions">
        <button onClick={() => setIsEditing(true)}>Редагувати</button>
        <button onClick={() => onCourseDelete(course.course_code)}>Видалити</button>
      </div>
    </div>
  );
}

export default CourseItem;