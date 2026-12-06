package com.model.contactmanager.service;

import com.model.contactmanager.model.ContactManager;
import com.model.contactmanager.repo.ContactRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class ContactService {
	private final ContactRepository contactRepository;

	public ContactService(ContactRepository contactRepository) {
		this.contactRepository = contactRepository;
	}

	public List<ContactManager> getAllContacts() {
		return contactRepository.findAll();
	}

	public ContactManager getContactById(Long id) {
		return contactRepository.findById(id)
				.orElseThrow(() -> new ContactNotFoundException(id));
	}

	public ContactManager createContact(ContactManager contact) {
		contact.setId(null);
		return contactRepository.save(contact);
	}

	public ContactManager updateContact(Long id, ContactManager contact) {
		ContactManager existing = getContactById(id);
		existing.setName(contact.getName());
		existing.setPhone(contact.getPhone());
		existing.setEmail(contact.getEmail());
		existing.setAddress(contact.getAddress());
		existing.setNotes(contact.getNotes());
		return contactRepository.save(existing);
	}

	public void deleteContact(Long id) {
		getContactById(id);
		contactRepository.deleteById(id);
	}
}
