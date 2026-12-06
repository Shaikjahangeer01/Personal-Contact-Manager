package com.model.contactmanager.repo;

import com.model.contactmanager.model.ContactManager;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ContactRepository extends JpaRepository<ContactManager, Long> {
}
