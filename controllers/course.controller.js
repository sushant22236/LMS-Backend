import Course from '../models/course.model.js';
import AppError from '../utils/error.util.js';
import cloudinary from 'cloudinary';
import fs from 'fs/promises';

const getAllCourses = async (req, res, next) => {
   try{
    const courses = await Course.find({}).select('-lectures');

    res.send(200).json({
        success: true,
        message: 'All courses',
        courses,
    });
   }
   catch(e){
    return next(new AppError('file not uploaded please try again', 401));
   }
};

const getLectureByCourseId = async (req, res, next) => {
    try{
        const {id} = req.params;
        const course = await Course.findById(id);

        if(!course){
            return next(new AppError('invalid course id', 401));
        }

        res.send(200).json({
            success: true,
            message: 'Course lecture fetch sucessfully',
            lectures: course.lectures
        });
    }
    catch(e) {
        return next(new AppError(e.message, 401));
    }

};

const createCourses = async (req, res, next) => {
    const {title, description, category, createdBy} = req.body;

    if(!title || !description || !category || !createdBy){
        return next(new AppError('All field are required', 500));

    }
    const course = await Course.create({
        title,
        description,
        category,
        createdBy,
        thumbnail: {
            public_id: 'Dummy',
            secure_url: 'Dummy',
        },
    });

    if(!course){
        return next(new AppError('Course could not created, please try again', 500));
    }
    if(req.file) {
        try{
            const result = await cloudinary.v2.uploader.upload(req.file.path, {
                folder: 'lms'
            });
            if(result){
                course.thumbnail.public_id = result.public_id;
                course.thumbnail.secure_url = result.secure_url;
            }
            fs.rm(`uploads/${req.file.filename}`);
        }
        catch(e){
            return next(new AppError(e.message, 500));

        }
    }

    await course.save();

    res.send(200).json({
        success: true,
        message: 'Course created sucessfully',
        course,
    });
};

const updateCourses = async (req, res, next) => {
    try{
        const {id} = req.params;
        const course = await Course.findByIdAndUpdate(
            id,
            {
                $set: req.body
            },
            {
                runValidators: true
            }
        );
        if(!course){
            return next(new AppError('course with given id does not exist', 500));

        }

        res.status(200).json({
            success: true,
            message: 'course updated sucessfully!',
            course,
        })
    }
    catch(e) {
        return next(new AppError(e.message, 500));
    }

    
};

const removeCourses = async (req, res, next) => {
    try{
        const {id} = req.params;
        const course = await Course.findById(id);

        if(!course){
            return next(new AppError('Course given by id does not exist', 500));

        }
        await Course.findByIdAndDelete(id);

        res.status(200).json({
            success: true,
            message: 'course deleted sucessfully!',
            course,
        })
    }
    catch(e) {
        return next(new AppError(e.message, 500));

    }
}

const addLectureToCourseById = async (req, res, next) => {
    try{
        const {title, description} = req.body;
        const {id} = req.params

    if(!title || !description){
        return next(new AppError('All fields are required', 500));

    }
    const course = await Course.findById(id);

    if(!course){
        return next(new AppError('Course with given id does not exist', 500));
    }
    const lectureData = {
        title, 
        description,
        lecture: {}
    };
    
    if(req.file) {
        try{
            const result = await cloudinary.v2.uploader.upload(req.file.path, {
                folder: 'lms'
            });
            if(result){
                lectureData.lecture.public_id = result.public_id;
                lectureData.lecture.secure_url = result.secure_url;
            }
            fs.rm(`uploads/${req.file.filename}`);
        }
        catch(e){
            return next(new AppError(e.message, 500));

        }
    }
    course.lectures.push(lectureData);
    course.numberOfLecture = course.lectures.length;
    
    await course.save();

    res.status(200).json({
        success: true,
        message:  'lecture sucessfully added to the course!',
        course
    });
    }
    catch(e) {
        return next(new AppError(e.message, 500));
    }
};

export { getAllCourses, getLectureByCourseId, createCourses, updateCourses, removeCourses, addLectureToCourseById };