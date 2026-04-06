import { User } from '../../src/models/User.model';
import { tokenService } from '../../src/services/token.service';

export async function createVerifiedUser(overrides?: Partial<{
  email: string;
  firstName: string;
  lastName: string;
}>) {
  const user = await User.create({
    email: overrides?.email ?? 'hiker@example.com',
    passwordHash: 'Password1', // pre-save hook hashes
    firstName: overrides?.firstName ?? 'Jane',
    lastName: overrides?.lastName ?? 'Doe',
    emailVerified: true,
    verificationBadges: ['email_verified'],
  });

  const accessToken = tokenService.issueAccessToken(user._id.toString(), user.email);

  return { user, accessToken };
}
