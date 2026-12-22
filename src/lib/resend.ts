import { Resend } from 'resend';

let client: Resend | undefined;

// Created on first use: the constructor throws without a key, which would break `next build`.
const resend = {
  get emails() {
    return (client ??= new Resend(process.env.RESEND_API_KEY)).emails;
  },
};

export default resend;
