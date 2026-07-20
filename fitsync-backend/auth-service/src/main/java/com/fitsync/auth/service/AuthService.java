package com.fitsync.auth.service;

import com.fitsync.auth.dto.AuthResponseDTO;
import com.fitsync.auth.dto.UserLoginDTO;
import com.fitsync.auth.dto.UserRegisterDTO;

public interface AuthService {

    AuthResponseDTO register(UserRegisterDTO registerDTO);

    AuthResponseDTO login(UserLoginDTO loginDTO);
}
