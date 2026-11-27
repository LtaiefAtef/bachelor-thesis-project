package com.auth.backend.service;

import com.auth.backend.dto.AddClaimRequest;
import com.auth.backend.dto.Claim;
import com.auth.backend.dto.Contract;
import com.auth.backend.dto.User;

import com.auth.backend.repository.ClaimRepository;
import com.auth.backend.repository.ContractRepository;
import com.auth.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final ContractRepository contractRepository;
    private final ClaimRepository claimRepository;

    // ── Users ──────────────────────────────────────────────────

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public List<User> searchUsers(String keyword) {
        return userRepository.searchUsers(keyword);
    }

    public User getUserById(String id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found: " + id));
    }
    public User getUserByUsername(String username){
        try{
            return userRepository.findByUsername(username).get();
        }catch(Exception e){
            e.printStackTrace();
            return null;
        }
    }
    public User saveUser(User user) {
        return userRepository.save(user);
    }
    
    // ── Contracts ──────────────────────────────────────────────

    public List<Contract> getClientContract(String contractNumber) {
        return contractRepository.findByContractNumber(contractNumber);
    }
    public List<Contract> getAllContracts() {
        return contractRepository.findAll();
    }
    public Contract createContractForClient(Contract contract){
        return contractRepository.save(contract);
    }
    public ResponseEntity<?> getClientContract(String contractNumber, String insuranceCompany, String registration){
        List<Contract> userContract = contractRepository.findByContractNumberAndInsuranceCompanyAndRegistration(contractNumber, insuranceCompany, registration);
        if (userContract.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body("Contract not found for the given criteria");
        }
        return ResponseEntity.ok(userContract);
    }
    // ── Claims ─────────────────────────────────────────────────
    public List<Claim> findClaims(){
        return claimRepository.findAll();
    }
    public Claim createClaim(Claim claim){
        claim.setClaimId(generateUniqueCode());
        return claimRepository.save(claim);
    }
    public List<Claim> getClaimByClaimId(String claimId){
        return claimRepository.findByClaimId(claimId);
    }
    public User addClaimIdToUser(AddClaimRequest claim){
        User user = userRepository.findByUsername(claim.getUsername()).get();
        List<String> currentClaims = user.getMyClaims();
        if (currentClaims == null) {
            currentClaims = new ArrayList<>();
        }
        currentClaims.add(claim.getClaimId());
        user.setMyClaims(currentClaims);
        return userRepository.save(user);
    }
    private String generateUniqueCode() {
        String code;
        int year = java.time.Year.now().getValue();
        java.util.Random random = new java.util.Random();
        do {
            int randomNum1 = 1000 + random.nextInt(9000);
            int randomNum2 = 1000 + random.nextInt(9000);
            code = "CL-" + year + "-" + randomNum1 + "-" + randomNum2;
        } while (claimRepository.existsByClaimId(code));
        return code;
    }
}