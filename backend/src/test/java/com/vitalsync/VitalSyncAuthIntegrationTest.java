package com.vitalsync;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.vitalsync.model.Role;
import com.vitalsync.model.User;
import com.vitalsync.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("h2")
@TestPropertySource(properties = {
    "app.jwt.secret=vitalsync-test-secret-key-at-least-256-bits-long-32-chars",
    "app.jwt.expiration-ms=86400000"
})
class VitalSyncAuthIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @BeforeEach
    void cleanDb() {
        userRepository.deleteAll();
    }

    @Test
    void registerHashesPasswordAndEnforcesRoleBasedAccess() throws Exception {
        String doctorPayload = """
            {
              "name": "Elena Vance",
              "email": "elena.vance@vitalsync.org",
              "password": "ClinicalPass123",
              "role": "DOCTOR"
            }
            """;

        MvcResult regResult = mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(doctorPayload))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.token").isNotEmpty())
            .andExpect(jsonPath("$.user.email").value("elena.vance@vitalsync.org"))
            .andExpect(jsonPath("$.user.role").value("DOCTOR"))
            .andExpect(jsonPath("$.user.password").doesNotExist())
            .andReturn();

        User saved = userRepository.findByEmail("elena.vance@vitalsync.org").orElseThrow();
        assertThat(saved.getPassword()).isNotEqualTo("ClinicalPass123");
        assertThat(saved.getPassword()).startsWith("$2");
        assertThat(saved.getRole()).isEqualTo(Role.DOCTOR);

        JsonNode regJson = objectMapper.readTree(regResult.getResponse().getContentAsString());
        String doctorToken = regJson.get("token").asText();

        // Duplicate email -> 409 Conflict
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(doctorPayload))
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.status").value(409));

        // Doctor can access /api/users/me and /api/doctor/dashboard
        mockMvc.perform(get("/api/users/me")
                .header("Authorization", "Bearer " + doctorToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.email").value("elena.vance@vitalsync.org"));

        mockMvc.perform(get("/api/doctor/dashboard")
                .header("Authorization", "Bearer " + doctorToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.user.role").value("DOCTOR"));

        // Doctor cannot access /api/patient/dashboard -> 403 Forbidden
        mockMvc.perform(get("/api/patient/dashboard")
                .header("Authorization", "Bearer " + doctorToken))
            .andExpect(status().isForbidden())
            .andExpect(jsonPath("$.status").value(403));

        // Missing or tampered token -> 401 Unauthorized
        mockMvc.perform(get("/api/doctor/dashboard"))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.status").value(401));

        mockMvc.perform(get("/api/doctor/dashboard")
                .header("Authorization", "Bearer " + doctorToken + "tampered"))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    void loginWithValidAndInvalidCredentials() throws Exception {
        String patientPayload = """
            {
              "name": "Marcus Cole",
              "email": "marcus.cole@vitalsync.org",
              "password": "PatientPass123",
              "role": "PATIENT"
            }
            """;

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(patientPayload))
            .andExpect(status().isCreated());

        String loginOk = """
            {
              "email": "marcus.cole@vitalsync.org",
              "password": "PatientPass123"
            }
            """;

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(loginOk))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.token").isNotEmpty())
            .andExpect(jsonPath("$.user.role").value("PATIENT"));

        String loginBad = """
            {
              "email": "marcus.cole@vitalsync.org",
              "password": "WrongPassword"
            }
            """;

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(loginBad))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.status").value(401));
    }
}
