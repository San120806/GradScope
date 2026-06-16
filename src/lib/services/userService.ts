import dbConnect from '../dbConnect';
import User, { IUser } from '../models/User';

export async function findOrCreateUser(name: string, email: string): Promise<IUser> {
  await dbConnect();
  if (!email) {
    throw new Error('Email is required');
  }

  let user = await User.findOne({ email });
  if (!user) {
    user = await User.create({
      name: name || email.split('@')[0],
      email,
    });
  } else if (name && user.name !== name) {
    user.name = name;
    await user.save();
  }

  return user;
}
