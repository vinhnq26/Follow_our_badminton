import { ArrowLeft } from "lucide-react";

export default function NotFoundPage() {
	return (
		<main className="not-found-page" aria-labelledby="not-found-title">
			<section className="not-found-card">
				<p className="not-found-code">404</p>
				<h1 id="not-found-title">Không tìm thấy trang</h1>
				<p className="not-found-description">
					Có vẻ bạn đã đi lạc sân! Trang này không tồn tại, đã được di chuyển
					hoặc đã bị xóa.
				</p>
				<a
					className="button button-primary not-found-home"
					href="https://follow-our-badminton.vercel.app/"
				>
					<ArrowLeft size={18} aria-hidden="true" /> Quay đầu là bờ
				</a>
			</section>
		</main>
	);
}
