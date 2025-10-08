import React, { useState } from 'react';

function CourseInput({ onAddCourse }) {
  const [courseData, setCourseData] = useState({
    language: '',
    level: '',
    duration: '',
    price: '',
    course_name: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (courseData.language && courseData.course_name) {
      onAddCourse(courseData);
      setCourseData({
        language: '',
        level: '',
        duration: '',
        price: '',
        course_name: ''
      });
      alert('Курс успішно додано!');
    } else {
      alert('Будь ласка, заповніть обовязкові поля: Назва курсу та Мова');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCourseData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="course-input">
      <h3>Додати новий курс</h3>
      
      <input
        name="course_name"
        value={courseData.course_name}
        onChange={handleChange}
        placeholder="Назва курсу *"
        required
      />
      
      <input
        name="language"
        value={courseData.language}
        onChange={handleChange}
        placeholder="Мова *"
        required
      />
      
      <select name="level" value={courseData.level} onChange={handleChange}>
        <option value="">Оберіть рівень</option>
        <option value="Початковий">Початковий</option>
        <option value="Середній">Середній</option>
        <option value="Просунутий">Просунутий</option>
      </select>
      
      <input
        name="duration"
        value={courseData.duration}
        onChange={handleChange}
        placeholder="Тривалість (наприклад, 3 місяці)"
      />
      
      <input
        name="price"
        type="number"
        value={courseData.price}
        onChange={handleChange}
        placeholder="Ціна (грн)"
      />
      
      <button type="submit">Додати курс</button>
      <p style={{ fontSize: '12px', color: '#666', marginTop: '10px' }}>
        * Обов'язкові поля. Дані зберігаються в вашому браузері.
      </p>
    </form>
  );
}

export default CourseInput;