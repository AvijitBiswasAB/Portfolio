// Shared data hooks for the designs in /designs.
// They reuse the real API client, so every design shows the same content as the Classic site.
import { useCallback, useEffect, useState } from 'react';
import { getProfile, sendMessage } from '../../src/api.js';

export function useProfile() {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');

  const reload = useCallback(() => {
    setError('');
    getProfile()
      .then(setProfile)
      .catch((err) => setError(err.message));
  }, []);

  useEffect(reload, [reload]);
  return { profile, error, reload };
}

const EMPTY = { name: '', email: '', subject: '', message: '', website: '' };

export function useContactForm() {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const update = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setFieldErrors((fe) => ({ ...fe, [name]: undefined }));
  };

  async function submit(e) {
    e.preventDefault();
    setStatus('sending');
    setError('');
    try {
      await sendMessage(form);
      setStatus('sent');
      setForm(EMPTY);
    } catch (err) {
      setStatus('error');
      setError(err.message);
      setFieldErrors(err.fields || {});
    }
  }

  return { form, update, submit, status, error, fieldErrors, reset: () => setStatus('idle') };
}

export const shortUrl = (url) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
