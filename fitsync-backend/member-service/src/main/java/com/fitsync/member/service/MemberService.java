package com.fitsync.member.service;

import com.fitsync.member.dto.MemberRequestDTO;
import com.fitsync.member.dto.MemberResponseDTO;

import java.util.List;

public interface MemberService {
    MemberResponseDTO saveMember(MemberRequestDTO memberRequestDTO);
    List<MemberResponseDTO> getAllMembers();
    MemberResponseDTO getMemberById(Long id);
    void deleteMember(Long id);
}
