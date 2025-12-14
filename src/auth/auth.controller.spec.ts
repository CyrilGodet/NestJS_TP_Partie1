import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController', () => {
  let controller: AuthController;
  let service: AuthService;

  const mockAuthService = {
    signup: jest.fn(),
    login: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    service = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('signup', () => {
    it('should create a new player', async () => {
      const createPlayerDto = { username: 'testuser', password: 'password123' };
      const authResponse = {
        access_token: 'jwt-token',
        user: {
          id: 1,
          username: 'testuser',
          wins: 0,
          losses: 0,
          score: 0,
        },
      };

      mockAuthService.signup.mockResolvedValue(authResponse);

      const result = await controller.signup(createPlayerDto);

      expect(mockAuthService.signup).toHaveBeenCalledWith(createPlayerDto);
      expect(result).toEqual(authResponse);
    });
  });

  describe('login', () => {
    it('should login an existing player', async () => {
      const loginDto = { username: 'testuser', password: 'password123' };
      const authResponse = {
        access_token: 'jwt-token',
        user: {
          id: 1,
          username: 'testuser',
          wins: 5,
          losses: 2,
          score: 10,
        },
      };

      mockAuthService.login.mockResolvedValue(authResponse);

      const result = await controller.login(loginDto);

      expect(mockAuthService.login).toHaveBeenCalledWith(loginDto);
      expect(result).toEqual(authResponse);
    });
  });
});
