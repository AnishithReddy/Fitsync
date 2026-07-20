package com.fitsync.client.controller;

import com.fitsync.client.dto.ApiCallResult;
import com.fitsync.client.service.GatewayApiService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

@Controller
public class ClientController {

    private final GatewayApiService gatewayApiService;

    public ClientController(GatewayApiService gatewayApiService) {
        this.gatewayApiService = gatewayApiService;
    }

    @GetMapping("/")
    public String index(Model model) {
        model.addAttribute("path", "/auth/health");
        model.addAttribute("token", "");
        return "index";
    }

    @PostMapping("/call")
    public String callGatewayApi(@RequestParam("path") String path,
                                 @RequestParam(value = "token", required = false) String token,
                                 Model model) {
        ApiCallResult result = gatewayApiService.callGet(path, token);
        model.addAttribute("result", result);
        model.addAttribute("path", path);
        model.addAttribute("token", token == null ? "" : token);
        return "index";
    }

    @GetMapping("/sample/auth-health")
    public String sampleAuthHealth(Model model) {
        ApiCallResult result = gatewayApiService.callGet("/auth/health", null);
        model.addAttribute("result", result);
        model.addAttribute("path", "/auth/health");
        model.addAttribute("token", "");
        return "index";
    }
}
