package com.fitsync.client.service;

import com.fitsync.client.dto.ApiCallResult;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestTemplate;

@Service
public class GatewayApiService {

    private final RestTemplate restTemplate;

    @Value("${gateway.base-url}")
    private String gatewayBaseUrl;

    public GatewayApiService(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    public ApiCallResult callGet(String path, String bearerToken) {
        ApiCallResult result = new ApiCallResult();
        String normalizedPath = path.startsWith("/") ? path : "/" + path;
        String url = gatewayBaseUrl + normalizedPath;
        result.setEndpoint(url);

        HttpHeaders headers = new HttpHeaders();
        if (bearerToken != null && !bearerToken.isBlank()) {
            headers.setBearerAuth(bearerToken.trim());
        }

        try {
            ResponseEntity<String> response = restTemplate.exchange(
                    url,
                    HttpMethod.GET,
                    new HttpEntity<>(headers),
                    String.class
            );
            result.setStatusCode(response.getStatusCode().value());
            result.setResponseBody(response.getBody());
        } catch (HttpStatusCodeException ex) {
            result.setStatusCode(ex.getStatusCode().value());
            result.setResponseBody(ex.getResponseBodyAsString());
            result.setError("Request failed with HTTP status " + ex.getStatusCode().value());
        } catch (Exception ex) {
            result.setStatusCode(500);
            result.setError("Unexpected client error: " + ex.getMessage());
        }

        return result;
    }
}
