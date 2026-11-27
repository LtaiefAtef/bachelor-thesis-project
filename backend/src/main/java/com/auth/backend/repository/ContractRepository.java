package com.auth.backend.repository;


import org.springframework.data.mongodb.repository.MongoRepository;

import com.auth.backend.dto.Contract;

import java.util.List;

public interface ContractRepository extends MongoRepository<Contract, String> {

    List<Contract> findByDrivingLicenseNumber(String drivingLicenseNumber);
    List<Contract> findByContractNumber(String contractNumber);
    List<Contract> findByContractNumberAndInsuranceCompanyAndRegistration(
    String contractNumber,
    String insuranceCompany,
    String registration
    );
    // List<Contract> findContractByDrivingLicenseNumber(String drivingLicenseNumber); --- IGNORE ---
    List<Contract> findAll();
}
