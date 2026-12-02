
package com.springbook.reading.service;

import com.springbook.book.Book;
import com.springbook.book.BookRepository;
import com.springbook.reading.UserBook;
import com.springbook.reading.UserBookRepository;
import com.springbook.reading.ReadingStatus;
import com.springbook.reading.dto.UserBookRequest;
import com.springbook.reading.dto.UserBookResponse;
import com.springbook.user.User;
import com.springbook.user.UserRepository;
import com.springbook.reading.dto.UserBookUpdateRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.springbook.exception.ResourceNotFoundException;
import com.springbook.exception.DuplicateResourceException;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class UserBookService {

    private final UserBookRepository userBookRepository;
    private final UserRepository userRepository;
    private final BookRepository bookRepository;

    public UserBookService(
            UserBookRepository userBookRepository,
            UserRepository userRepository,
            BookRepository bookRepository
    ) {
        this.userBookRepository = userBookRepository;
        this.userRepository = userRepository;
        this.bookRepository = bookRepository;
    }

    @Transactional
    public UserBookResponse addBookToLibrary(
            Long userId,
            UserBookRequest request
    ) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found")
                );

        Book book = bookRepository.findById(request.bookId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Book not found")
                );

        if (userBookRepository.existsByUserIdAndBookId(
                userId, request.bookId())) {

            throw new DuplicateResourceException(
                    "This book is already in your library"
            );
        }

        UserBook userBook = new UserBook();

        userBook.setUser(user);
        userBook.setBook(book);
        userBook.setStatus(request.status());
        userBook.setRating(request.rating());
        userBook.setStartedAt(request.startedAt());
        userBook.setFinishedAt(request.finishedAt());
        userBook.setPersonalSummary(request.personalSummary());
        userBook.setPersonalReview(request.personalReview());

        UserBook saved = userBookRepository.save(userBook);

        return toResponse(saved);
    }

    public List<UserBookResponse> getUserLibrary(Long userId) {

        return userBookRepository.findByUserId(userId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public UserBookResponse getLibraryEntry(
            Long userId,
            Long userBookId
    ) {
        UserBook userBook = userBookRepository
                .findByIdAndUserId(userBookId, userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Library entry not found")
                );

        return toResponse(userBook);
    }
    public List<UserBookResponse> getUserBooksByStatus(
            Long userId,
            ReadingStatus status
    ) {

        return userBookRepository.findByUserIdAndStatus(userId, status)
                .stream()
                .map(this::toResponse)
                .toList();
    }


    @Transactional
    public UserBookResponse updateUserBook(
            Long userId,
            Long userBookId,
            UserBookUpdateRequest request
    ) {
        UserBook userBook = userBookRepository
                .findByIdAndUserId(userBookId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Library entry not found"));

        userBook.setStatus(request.status());
        userBook.setRating(request.rating());
        userBook.setStartedAt(request.startedAt());
        userBook.setFinishedAt(request.finishedAt());
        userBook.setPersonalSummary(request.personalSummary());
        userBook.setPersonalReview(request.personalReview());

        UserBook saved = userBookRepository.save(userBook);

        return toResponse(saved);
    }

    private UserBookResponse toResponse(UserBook userBook) {

        Book book = userBook.getBook();

        return new UserBookResponse(
                userBook.getId(),
                book.getId(),
                book.getTitle(),
                book.getAuthor(),
                book.getCoverUrl(),
                userBook.getStatus(),
                userBook.getRating(),
                userBook.getStartedAt(),
                userBook.getFinishedAt(),
                userBook.getPersonalSummary(),
                userBook.getPersonalReview()
        );
    }
}
