
import { Trip, Student } from '../types';

const TRIPS_KEY = 'patitour_trips';
const STUDENTS_KEY = 'patitour_students';

export const storageService = {
  getTrips: (): Trip[] => {
    const data = localStorage.getItem(TRIPS_KEY);
    return data ? JSON.parse(data) : [];
  },
  
  saveTrip: (trip: Trip) => {
    const trips = storageService.getTrips();
    const index = trips.findIndex(t => t.id === trip.id);
    if (index > -1) {
      trips[index] = trip;
    } else {
      trips.push(trip);
    }
    localStorage.setItem(TRIPS_KEY, JSON.stringify(trips));
  },

  deleteTrip: (id: string) => {
    const trips = storageService.getTrips().filter(t => t.id !== id);
    localStorage.setItem(TRIPS_KEY, JSON.stringify(trips));
    // Also clean up students for this trip
    const students = storageService.getStudents().filter(s => s.tripId !== id);
    localStorage.setItem(STUDENTS_KEY, JSON.stringify(students));
  },

  getStudents: (): Student[] => {
    const data = localStorage.getItem(STUDENTS_KEY);
    return data ? JSON.parse(data) : [];
  },

  saveStudent: (student: Student) => {
    const students = storageService.getStudents();
    const index = students.findIndex(s => s.id === student.id);
    if (index > -1) {
      students[index] = student;
    } else {
      students.push(student);
    }
    localStorage.setItem(STUDENTS_KEY, JSON.stringify(students));
  },

  getTripByShortId: (shortId: string): Trip | undefined => {
    return storageService.getTrips().find(t => t.shortId === shortId);
  }
};
