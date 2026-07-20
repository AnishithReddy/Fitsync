package com.fitsync.member.service;

import com.fitsync.member.dto.MemberRequestDTO;
import com.fitsync.member.dto.MemberResponseDTO;
import com.fitsync.member.entity.Member;
import com.fitsync.member.repository.MemberRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class MemberServiceImpl implements MemberService {

    private static final Logger logger = LoggerFactory.getLogger(MemberServiceImpl.class);

    private final MemberRepository repository;

    public MemberServiceImpl(MemberRepository repository) {
        this.repository = repository;
    }

    @Override
    public MemberResponseDTO saveMember(MemberRequestDTO dto) {
        logger.info("Saving member");
        logger.debug("Save request payload - name: {}, email: {}, status: {}",
                dto != null ? dto.getName() : null,
                dto != null ? dto.getEmail() : null,
                dto != null ? dto.getMembershipStatus() : null);
        try {
            Member member = new Member();
            member.setName(dto.getName());
            member.setEmail(dto.getEmail());
            member.setMembershipStatus(dto.getMembershipStatus());

            Member saved = repository.save(member);
            logger.info("Member saved successfully");
            logger.debug("Saved member id: {}", saved.getId());

            return new MemberResponseDTO(
                    saved.getId(),
                    saved.getName(),
                    saved.getEmail(),
                    saved.getMembershipStatus()
            );

        } catch (Exception e) {
            logger.error("Failed to save member", e);
            throw new RuntimeException(e.getMessage());
        }
    }

    @Override
    public List<MemberResponseDTO> getAllMembers() {
        logger.info("Fetching all members");
        try {
            List<MemberResponseDTO> members = repository.findAll()
                    .stream()
                    .map(m -> new MemberResponseDTO(
                            m.getId(),
                            m.getName(),
                            m.getEmail(),
                            m.getMembershipStatus()
                    ))
                    .collect(Collectors.toList());
            logger.info("Fetched all members successfully");
            logger.debug("Fetched member count: {}", members.size());
            return members;

        } catch (Exception e) {
            logger.error("Failed to fetch all members", e);
            throw new RuntimeException(e.getMessage());
        }
    }

    @Override
    public MemberResponseDTO getMemberById(Long id) {
        logger.info("Fetching member by id");
        logger.debug("Requested member id: {}", id);
        try {
            Member member = repository.findById(id)
                    .orElseThrow(() ->
                            new RuntimeException("Member not found with id: " + id)
                    );
            logger.info("Member fetched successfully");
            logger.debug("Fetched member id: {}", member.getId());

            return new MemberResponseDTO(
                    member.getId(),
                    member.getName(),
                    member.getEmail(),
                    member.getMembershipStatus()
            );

        } catch (RuntimeException e) {
            logger.error("Failed to fetch member by id: {}", id, e);
            throw e;
        } catch (Exception e) {
            logger.error("Unexpected error while fetching member by id: {}", id, e);
            throw new RuntimeException(e.getMessage());
        }
    }

    @Override
    public void deleteMember(Long id) {
        logger.info("Deleting member");
        logger.debug("Delete member id: {}", id);
        try {
            repository.deleteById(id);
            logger.info("Member deleted successfully");
        } catch (Exception e) {
            logger.error("Failed to delete member with id: {}", id, e);
            throw new RuntimeException(e.getMessage());
        }
    }
}
