package com.fitsync.member.controller;

import com.fitsync.member.service.MemberService;
import com.fitsync.member.client.EquipmentClient;
import com.fitsync.member.client.dto.EquipmentSummaryDTO;
import com.fitsync.member.dto.MemberRequestDTO;
import com.fitsync.member.dto.MemberResponseDTO;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/members")
public class MemberController {

    private static final Logger logger = LoggerFactory.getLogger(MemberController.class);

    @Autowired
    private MemberService memberService;

    @Autowired
    private EquipmentClient equipmentClient;

    @GetMapping("/test-equipment")
    public List<EquipmentSummaryDTO> testEquipmentConnection() {
        logger.info("REST request to test equipment connection via OpenFeign");
        return equipmentClient.getAvailableEquipment();
    }

    @GetMapping
    public List<MemberResponseDTO> getAll() {
        logger.info("REST request to get all members");
        return memberService.getAllMembers();
    }

    @GetMapping("/{id}")
    public MemberResponseDTO getById(@PathVariable Long id) {
        logger.info("REST request to get member by id: {}", id);
        return memberService.getMemberById(id);
    }

    @PostMapping
    public MemberResponseDTO create(@RequestBody MemberRequestDTO memberRequestDTO) {
        logger.info("REST request to create member: {}", memberRequestDTO.getName());
        return memberService.saveMember(memberRequestDTO);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        logger.info("REST request to delete member id: {}", id);
        memberService.deleteMember(id);
    }
}
