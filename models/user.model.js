import {Schema, model} from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

const userSchema = new Schema ({
    fullName:{
        type: 'String',
        required: [true, 'Name should be required'],
        minLength: [5, 'Name must be at least 5 char'],
        maxLength: [50, 'Name should be less than 50 char'],
        lowercase : true,
        trim: true
    },
    email:{
        type: 'String',
        required: [true, 'email is required'],
        lowercase: true,
        trim: true,
        unique: true
    },
    password:{
        type: 'String',
        required: [true, 'Password must be required'],
        minLength: [8, 'Password must be at least 8 char'],
        select: false
    },
    avatar:{
        public_id: {
            type: 'String'
        }, 
        secure_url: {
            type: 'String'
        }
    },
    role:{
        type: 'String',
        enum: ['USER' , 'ADMIN'],
        default: 'USER'
    },
    forgotPasswordToken: String,
    forgotPasswordExpiry: Date,

    subscription: {
        id: String,
        status: String
    }

}, {
    timestamps: true
});

userSchema.pre('save', async function (next){
    if(!this.isModified('password')){
        return next();
    }
    this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods = {
    generateJWTToken: async function(){
        return await jwt.sign(
            {id: this._id, email: this.email, subscription: this.subscription, role: this.role },
            process.env.JWT_SECRET,
            {
                expiresIn: 10* 60* 1000,
            }
        )
    },

    comparePassword: async function(plainTextPassword){
        return await bcrypt.compare(plainTextPassword, this.password)
    },

    generatePasswordResetToken: async function () {
        const resetToken = crypto.randomBytes(20).toString('hex');

        this.generatePasswordResetToken = crypto
           .createHash('sha256')
           .update(resetToken)
           .digest('hex')
        ;
        this.forgotPasswordToken = Date.now() + 15 * 60 * 1000;

        return resetToken;
    }

}

const User = model('User', userSchema);

export default User;