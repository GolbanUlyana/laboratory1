import React, { useState, useEffect } from 'react';
import CourseInput from './CourseInput';
import CoursesList from './CoursesList';

function CourseContainer() {
  const [courses, setCourses] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  
  useEffect(() => {
    console.log('🔍 Завантаження даних з Local Storage...');
    
    try {
      const savedCourses = localStorage.getItem('languageCourses');
      console.log('📁 Знайдено в Local Storage:', savedCourses);
      
      if (savedCourses && savedCourses !== 'null' && savedCourses !== 'undefined') {
        const parsedCourses = JSON.parse(savedCourses);
        console.log('📊 Розпарсені курси:', parsedCourses);
        
        if (Array.isArray(parsedCourses) && parsedCourses.length > 0) {
          setCourses(parsedCourses);
          console.log('✅ Курси успішно завантажено');
        } else {
          
          console.log('📝 Використовуються тестові дані');
          setCourses(getMockCourses());
        }
      } else {
        
        console.log('📝 Local Storage порожній, використовуються тестові дані');
        setCourses(getMockCourses());
      }
    } catch (error) {
      console.error('❌ Помилка завантаження:', error);
      setCourses(getMockCourses());
    }
    
    setIsLoaded(true);
  }, []);

  
  const getMockCourses = () => {
    return [
      {
        course_code: 1,
        language: "Англійська",
        level: "Початковий",
        duration: "3 місяці",
        price: 3000,
        course_name: "Англійська для початківців"
      },
      {
        course_code: 2,
        language: "Іспанська",
        level: "Середній",
        duration: "4 місяці",
        price: 4000,
        course_name: "Іспанська інтенсив"
      }
    ];
  };

  
  useEffect(() => {
    if (isLoaded) {
      console.log('💾 Збереження курсів:', courses);
      try {
        localStorage.setItem('languageCourses', JSON.stringify(courses));
        console.log('✅ Дані успішно збережено в Local Storage');
      } catch (error) {
        console.error('❌ Помилка збереження:', error);
      }
    }
  }, [courses, isLoaded]);

  const addCourse = (courseData) => {
    console.log('➕ Додавання нового курсу:', courseData);
    const newCourse = {
      course_code: Date.now(), 
      ...courseData
    };
    setCourses(prevCourses => [...prevCourses, newCourse]);
  };

  const deleteCourse = (courseCode) => {
    console.log('🗑️ Видалення курсу з ID:', courseCode);
    setCourses(prevCourses => prevCourses.filter(course => course.course_code !== courseCode));
  };

  const updateCourse = (updatedCourse) => {
    console.log('✏️ Оновлення курсу:', updatedCourse);
    setCourses(prevCourses => 
      prevCourses.map(course => 
        course.course_code === updatedCourse.course_code ? updatedCourse : course
      )
    );
  };

  
  const clearAllCourses = () => {
    if (window.confirm('Ви впевнені, що хочете видалити всі курси?')) {
      console.log('🧹 Очищення всіх курсів');
      setCourses([]);
    }
  };

  
  const resetToMockData = () => {
    if (window.confirm('Відновити тестові дані? Поточні курси будуть втрачені.')) {
      console.log('🔄 Відновлення тестових даних');
      setCourses(getMockCourses());
    }
  };

  console.log('🎯 Поточний стан курсів:', courses);

  if (!isLoaded) {
    return <div>Завантаження...</div>;
  }

  return (
    <div className="course-container">
      <h1>Система управління курсами іноземних мов</h1>
      
      <div className="control-buttons">
        <button onClick={clearAllCourses} className="btn btn-danger">
          Очистити всі курси
        </button>
        <button onClick={resetToMockData} className="btn btn-secondary">
          Відновити тестові дані
        </button>
      </div>

      <CourseInput onAddCourse={addCourse} />
      <CoursesList 
        courses={courses} 
        onCourseUpdate={updateCourse}
        onCourseDelete={deleteCourse}
      />
      
      <div style={{ marginTop: '20px', fontSize: '12px', color: '#666' }}>
        <strong>Діагностика:</strong> {courses.length} курс(ів) завантажено | 
        Local Storage доступний: {typeof Storage !== 'undefined' ? '✅' : '❌'}
      </div>
    </div>
  );
}

export default CourseContainer;