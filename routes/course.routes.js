import { Router } from 'express';
import { getAllCourses, getLectureByCourseId, createCourses, updateCourses, removeCourses, addLectureToCourseById} from '../controllers/course.controller.js';
import {authorizedRoles, isLoggedIn, authorizeSubscriber} from '../middlewares/auth.middlewares.js';
import upload from '../middlewares/multer.middleware.js';

const router = Router();

router.route('/')
    .get(getAllCourses)
    .post(isLoggedIn, authorizedRoles('ADMIN'), upload.single('thumbnail'), createCourses);

router.route('/:id')
    .get(isLoggedIn, authorizeSubscriber ,getLectureByCourseId)
    .put(isLoggedIn, authorizedRoles('ADMIN'), updateCourses)
    .delete(isLoggedIn, authorizedRoles('ADMIN'), removeCourses)
    .post(isLoggedIn, authorizedRoles('ADMIN'),  upload.single('lecture'), addLectureToCourseById);

export default router;





