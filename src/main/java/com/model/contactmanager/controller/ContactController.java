package com.model.contactmanager.controller;

import com.model.contactmanager.model.ContactManager;
import com.model.contactmanager.service.ContactNotFoundException;
import com.model.contactmanager.service.ContactService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/contacts")
public class ContactController {
	private final ContactService contactService;

	public ContactController(ContactService contactService) {
		this.contactService = contactService;
	}

	@GetMapping
	public List<ContactManager> getAllContacts() {
		return contactService.getAllContacts();
	}

	@GetMapping("/{id}")
	public ContactManager getContact(@PathVariable Long id) {
		return contactService.getContactById(id);
	}

	@PostMapping
	public ResponseEntity<ContactManager> createContact(@Valid @RequestBody ContactManager contact) {
		return ResponseEntity.status(HttpStatus.CREATED).body(contactService.createContact(contact));
	}

	@PutMapping("/{id}")
	public ContactManager updateContact(@PathVariable Long id, @Valid @RequestBody ContactManager contact) {
		return contactService.updateContact(id, contact);
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> deleteContact(@PathVariable Long id) {
		contactService.deleteContact(id);
		return ResponseEntity.noContent().build();
	}

	@ExceptionHandler(ContactNotFoundException.class)
	public ResponseEntity<Map<String, String>> handleNotFound(ContactNotFoundException exception) {
		return ResponseEntity.status(HttpStatus.NOT_FOUND)
				.body(Map.of("error", exception.getMessage()));
	}
}
